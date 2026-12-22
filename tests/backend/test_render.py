# BakauRadar – Unit Tests: Render

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "backend", "lambdas"))

from render.app import handler as render_handler, fallback_narrative
from shared.constants import MANDATORY_LABEL, MANDATORY_STATEMENT
import pytest


def test_fallback_narrative_generation():
    """fallback_narrative generates valid schema even from minimal input."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": None,
            "trunk_diameter_cm": None,
            "tree_condition": None,
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": None,
            "erosion_signs": "Visible erosion near the tree",
            "water_condition": None,
            "physical_damage": None,
            "observations": None,
            "inspection_date": None,
            "inspector_name": None,
        },
        "validation": {
            "missing": ["Tree height", "Trunk diameter", "Soil condition", "Water condition",
                       "Physical damage", "Observations", "Inspection date", "Inspector name"],
            "errors": [],
            "completeness": "6/14",
        },
        "analysis": {
            "condition": {
                "level": "FAIR",
                "inspector_level": "FAIR",
                "evidence_level": "FAIR",
                "raised_by_evidence": False,
            },
            "domains": {
                "root_health_exposure": "Partially exposed roots",
                "leaf_health": "Healthy",
                "soil_stability": {"soil": "Not recorded", "erosion": "Visible erosion near the tree"},
                "environmental_stress": "Not recorded",
                "trunk_condition": {"height_m": None, "trunk_diameter_cm": None, "physical_damage": "Not recorded"},
                "physical_damage": "Not recorded",
            },
            "risk": {
                "level": "MEDIUM",
                "points": 4,
                "priority": "Priority – schedule targeted inspection",
                "follow_up": "Within 3 months",
                "factors": [
                    {
                        "name": "Exposed mangrove roots",
                        "severity": 1,
                        "evidence": "Root observation: Partially exposed roots",
                        "consequence": "Reduced anchorage and nutrient uptake; vulnerability to scour and mechanical injury",
                    },
                    {
                        "name": "Soil erosion",
                        "severity": 2,
                        "evidence": "Visible erosion near the tree",
                        "consequence": "Progressive loss of substrate around the root zone that may worsen root exposure",
                    },
                ],
            },
            "actions": {
                "immediate": ["No emergency action indicated by the recorded data; confirm during field verification"],
                "preventive": ["Avoid trampling, vessel wash and debris build-up around the root zone",
                              "Remove entangled litter without disturbing roots"],
                "soil_monitoring": ["Install fixed reference markers and photograph at each visit",
                                   "Measure soil-level change at the same points each inspection"],
                "root_monitoring": ["Photograph and describe root exposure at each visit; note undercutting"],
                "environmental_protection": ["Maintain a disturbance buffer; watch for pollution and upstream changes"],
                "follow_up": ["Follow-up inspection: within 3 months"],
            },
        },
    }
    
    narrative = fallback_narrative(event)
    
    # Verify schema
    assert "condition_explanation" in narrative
    assert "domain_findings" in narrative
    assert "risk_explanation" in narrative
    assert "potential_risks" in narrative
    assert "management_actions" in narrative
    assert "conclusion" in narrative
    
    # Verify content
    assert "FAIR" in narrative["condition_explanation"]
    assert len(narrative["domain_findings"]) > 0
    assert "MEDIUM" in narrative["risk_explanation"]
    assert len(narrative["potential_risks"]) > 0


def test_render_with_ai_narrative():
    """Render includes mandatory label when AI narrative used."""
    event = {
        "assessment_id": "assess-001",
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "Visible erosion near the tree",
            "water_condition": "Normal tidal regime",
            "physical_damage": "Minor",
            "observations": "Normal monitoring visit",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        },
        "validation": {"missing": [], "completeness": "14/14"},
        "analysis": {
            "condition": {"level": "FAIR", "inspector_level": "Fair", "evidence_level": "FAIR", "raised_by_evidence": False},
            "domains": {},
            "risk": {"level": "MEDIUM", "priority": "Priority – schedule targeted inspection", "follow_up": "Within 3 months"},
        },
        "narrative_ok": True,
        "postcheck": {"passed": True},
        "narrative": {
            "condition_explanation": "Tree is classified as FAIR.",
            "domain_findings": [{"domain": "Roots", "finding": "Partially exposed"}],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [{"name": "Test", "evidence": "Test", "potential_consequence": "Test"}],
            "management_actions": {
                "immediate": ["Inspect"],
                "preventive": ["Maintain"],
                "soil_monitoring": ["Monitor"],
                "root_monitoring": ["Observe"],
                "environmental_protection": ["Protect"],
            },
            "conclusion": "Must verify in field.",
        },
    }
    
    result = render_handler(event, None)
    markdown = result["report_markdown"]
    
    # Mandatory label must appear at top (blockquote) and bottom
    assert markdown.count(MANDATORY_LABEL) >= 2
    assert MANDATORY_STATEMENT in markdown
    assert result["used_ai"] is True
    assert result["status"] == "COMPLETED"


def test_render_with_fallback():
    """Render uses fallback narrative when postcheck fails."""
    event = {
        "assessment_id": "assess-002",
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "Visible erosion near the tree",
            "water_condition": "Normal tidal regime",
            "physical_damage": "Minor",
            "observations": "Normal monitoring visit",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        },
        "validation": {"missing": [], "completeness": "14/14"},
        "analysis": {
            "condition": {"level": "FAIR", "inspector_level": "Fair", "evidence_level": "FAIR", "raised_by_evidence": False},
            "domains": {
                "root_health_exposure": "Partially exposed roots",
                "leaf_health": "Healthy",
                "soil_stability": {"soil": "Firm, stable", "erosion": "Visible erosion near the tree"},
                "environmental_stress": "Normal tidal regime",
                "trunk_condition": {"height_m": 12, "trunk_diameter_cm": 50, "physical_damage": "Minor"},
                "physical_damage": "Minor",
            },
            "risk": {
                "level": "MEDIUM",
                "priority": "Priority – schedule targeted inspection",
                "follow_up": "Within 3 months",
                "factors": [
                    {"name": "Exposed roots", "severity": 1, "evidence": "Partially exposed", "consequence": "Test"},
                ],
            },
            "actions": {
                "immediate": ["Test"],
                "preventive": ["Test"],
                "soil_monitoring": ["Test"],
                "root_monitoring": ["Test"],
                "environmental_protection": ["Test"],
                "follow_up": ["Test"],
            },
        },
        "narrative_ok": False,  # Bedrock failed
        "postcheck": {"passed": False},
    }
    
    result = render_handler(event, None)
    markdown = result["report_markdown"]
    
    # Mandatory label must still appear
    assert MANDATORY_LABEL in markdown
    assert MANDATORY_STATEMENT in markdown
    assert result["used_ai"] is False
    assert result["status"] == "COMPLETED_FALLBACK"
    assert "rule-based fallback" in markdown


def test_render_unrecorded_fields_shown():
    """Render shows 'Not recorded' for null fields."""
    event = {
        "assessment_id": "assess-003",
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": None,
            "trunk_diameter_cm": None,
            "tree_condition": None,
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": None,
            "erosion_signs": "Visible erosion near the tree",
            "water_condition": None,
            "physical_damage": None,
            "observations": None,
            "inspection_date": None,
            "inspector_name": None,
        },
        "validation": {"missing": ["Height", "Diameter"], "completeness": "6/14"},
        "analysis": {
            "condition": {"level": "FAIR"},
            "domains": {
                "root_health_exposure": "Partially exposed roots",
                "leaf_health": "Healthy",
                "soil_stability": {"soil": "Not recorded", "erosion": "Visible erosion near the tree"},
                "environmental_stress": "Not recorded",
                "trunk_condition": {"height_m": None, "trunk_diameter_cm": None, "physical_damage": "Not recorded"},
                "physical_damage": "Not recorded",
            },
            "risk": {"level": "MEDIUM", "priority": "Priority", "follow_up": "Within 3 months", "factors": []},
            "actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
                "follow_up": [],
            },
        },
        "narrative_ok": False,
        "postcheck": {"passed": False},
    }
    
    result = render_handler(event, None)
    markdown = result["report_markdown"]
    
    # Check that "Not recorded" appears multiple times
    assert markdown.count("Not recorded") >= 5
    # Height and trunk diameter should show as "Not recorded"
    assert "| Height | Not recorded |" in markdown
    assert "| Trunk diameter | Not recorded |" in markdown


def test_render_all_sections_present():
    """Render includes all 10 required sections."""
    event = {
        "assessment_id": "assess-004",
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "Visible erosion near the tree",
            "water_condition": "Normal tidal regime",
            "physical_damage": "Minor",
            "observations": "Test",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        },
        "validation": {"missing": [], "completeness": "14/14"},
        "analysis": {
            "condition": {"level": "FAIR"},
            "domains": {},
            "risk": {"level": "MEDIUM", "priority": "Test", "follow_up": "Within 3 months", "factors": []},
            "actions": {"immediate": [], "preventive": [], "soil_monitoring": [], "root_monitoring": [],
                       "environmental_protection": [], "follow_up": []},
        },
        "narrative_ok": False,
        "postcheck": {"passed": False},
    }
    
    result = render_handler(event, None)
    markdown = result["report_markdown"]
    
    # All 10 sections should be present
    sections = [
        "## 1. Report Title",
        "## 2. Tree Identification",
        "## 3. Species Information",
        "## 4. Inspection Findings",
        "## 5. Tree Condition Assessment",
        "## 6. Preliminary Risk Assessment",
        "## 7. Potential Risks",
        "## 8. Recommended Management Actions",
        "## 9. Follow-up Inspection Schedule",
        "## 10. Conclusion",
    ]
    for section in sections:
        assert section in markdown, f"Missing section: {section}"
