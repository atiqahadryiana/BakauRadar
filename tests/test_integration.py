# BakauRadar – Integration Tests
# Test the full pipeline: validate → rules → postcheck → render

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend", "lambdas"))

from validate.app import handler as validate_handler
from rules.app import handler as rules_handler
from postcheck.app import handler as postcheck_handler
from render.app import handler as render_handler
from shared.constants import MANDATORY_LABEL, MANDATORY_STATEMENT
import pytest


def run_pipeline(input_data, with_narrative=None):
    """
    Run the full pipeline: validate → rules → postcheck → render.
    If with_narrative is provided, it's injected as the AI output.
    """
    event = {"input": input_data}
    
    # Step 1: Validate
    event = validate_handler(event, None)
    
    # Step 2: Rules
    event = rules_handler(event, None)
    
    # Step 3: Narrate (simulated with provided narrative or use fallback)
    if with_narrative:
        event["narrative"] = with_narrative
        event["narrative_ok"] = True
    else:
        event["narrative"] = None
        event["narrative_ok"] = False
    
    # Step 4: PostCheck
    event = postcheck_handler(event, None)
    
    # Step 5: Render
    result = render_handler(event, None)
    
    return result, event


def test_pipeline_mng001():
    """Full pipeline with MNG-001 demo data."""
    input_data = {
        "tree_id": "MNG-001",
        "species": "Rhizophora apiculata",
        "height_m": None,
        "trunk_diameter_cm": None,
        "tree_condition": "Fair",
        "root_condition": "Partially exposed roots",
        "leaf_condition": "Healthy",
        "soil_condition": None,
        "erosion_signs": "Visible erosion near the tree",
        "water_condition": None,
        "physical_damage": None,
        "observations": None,
        "inspection_date": None,
        "inspector_name": None,
    }
    
    result, event = run_pipeline(input_data)
    
    # Verify condition and risk
    assert event["analysis"]["condition"]["level"] == "FAIR"
    assert event["analysis"]["risk"]["level"] == "MEDIUM"
    
    # Verify validation
    assert event["validation"]["completeness"] == "6/14"
    
    # Verify render includes mandatory label
    markdown = result["report_markdown"]
    assert MANDATORY_LABEL in markdown
    assert MANDATORY_STATEMENT in markdown
    assert "FAIR" in markdown
    assert "MEDIUM" in markdown
    assert result["status"] == "COMPLETED_FALLBACK"  # No AI, so fallback


def test_pipeline_complete_data():
    """Full pipeline with complete data."""
    input_data = {
        "tree_id": "MNG-002",
        "species": "Bruguiera gymnorrhiza",
        "height_m": 14.5,
        "trunk_diameter_cm": 55,
        "tree_condition": "Healthy",
        "root_condition": "Healthy, no exposure",
        "leaf_condition": "Healthy",
        "soil_condition": "Firm, stable",
        "erosion_signs": "None observed",
        "water_condition": "Normal tidal regime",
        "physical_damage": "None",
        "observations": "Excellent condition, no concerns noted.",
        "inspection_date": "2024-01-15",
        "inspector_name": "Dr. Smith",
    }
    
    result, event = run_pipeline(input_data)
    
    # Verify condition and risk
    assert event["analysis"]["condition"]["level"] == "HEALTHY"
    assert event["analysis"]["risk"]["level"] == "LOW"
    
    # Verify validation is complete
    assert event["validation"]["completeness"] == "14/14"
    
    # Verify render
    markdown = result["report_markdown"]
    assert MANDATORY_LABEL in markdown
    assert "HEALTHY" in markdown
    assert "LOW" in markdown


def test_pipeline_with_valid_ai_narrative():
    """Full pipeline with valid AI-generated narrative."""
    input_data = {
        "tree_id": "MNG-003",
        "species": "Rhizophora",
        "height_m": 10,
        "trunk_diameter_cm": 50,
        "tree_condition": "Fair",
        "root_condition": "Partially exposed roots",  # severity 1
        "leaf_condition": "Healthy",  # severity 0
        "soil_condition": "Firm, stable",  # severity 0
        "erosion_signs": "Visible erosion near the tree",  # severity 2 → adds +1 compound = 3 points → MEDIUM
        "water_condition": "Normal tidal regime",  # severity 0
        "physical_damage": "None",  # severity 0
        "observations": "Routine inspection.",
        "inspection_date": "2024-01-15",
        "inspector_name": "Bob",
    }
    
    ai_narrative = {
        "condition_explanation": "Tree MNG-003 is classified as FAIR based on the inspection.",
        "domain_findings": [
            {"domain": "Roots", "finding": "Partially exposed roots noted"},
            {"domain": "Leaves", "finding": "Healthy foliage observed"},
        ],
        "risk_explanation": "Preliminary risk is MEDIUM due to partial root exposure and visible erosion.",
        "potential_risks": [
            {
                "name": "Exposed roots",
                "evidence": "Roots are partially exposed",
                "potential_consequence": "May reduce anchorage over time",
            },
            {
                "name": "Soil erosion",
                "evidence": "Visible erosion near the tree",
                "potential_consequence": "May worsen root exposure",
            },
        ],
        "management_actions": {
            "immediate": ["Monitor"],
            "preventive": ["Avoid trampling"],
            "soil_monitoring": ["Install markers"],
            "root_monitoring": ["Photograph"],
            "environmental_protection": ["Maintain buffer"],
        },
        "conclusion": "Must be verified in the field.",
    }
    
    result, event = run_pipeline(input_data, with_narrative=ai_narrative)
    
    # Verify postcheck passed
    assert event["postcheck"]["passed"] is True
    
    # Verify AI was used
    assert result["used_ai"] is True
    assert result["status"] == "COMPLETED"
    
    # Verify render includes AI narrative
    markdown = result["report_markdown"]
    assert "FAIR" in markdown
    assert "MEDIUM" in markdown
    assert "Partially exposed roots noted" in markdown


def test_pipeline_postcheck_fails_on_bad_narrative():
    """Full pipeline where post-check catches bad narrative."""
    input_data = {
        "tree_id": "MNG-004",
        "species": "Rhizophora",
        "height_m": 10,
        "trunk_diameter_cm": 50,
        "tree_condition": "Fair",
        "root_condition": "Partially exposed roots",
        "leaf_condition": "Healthy",
        "soil_condition": "Firm, stable",
        "erosion_signs": "Minor signs",
        "water_condition": "Normal tidal regime",
        "physical_damage": "None",
        "observations": "Routine inspection.",
        "inspection_date": "2024-01-15",
        "inspector_name": "Bob",
    }
    
    # Bad narrative: claims POOR instead of FAIR
    bad_narrative = {
        "condition_explanation": "Tree MNG-004 is classified as POOR.",  # Wrong level
        "domain_findings": [],
        "risk_explanation": "Preliminary risk is MEDIUM.",
        "potential_risks": [],
        "management_actions": {
            "immediate": [],
            "preventive": [],
            "soil_monitoring": [],
            "root_monitoring": [],
            "environmental_protection": [],
        },
        "conclusion": "No data",
    }
    
    result, event = run_pipeline(input_data, with_narrative=bad_narrative)
    
    # Verify postcheck failed
    assert event["postcheck"]["passed"] is False
    
    # Verify fallback was used
    assert result["used_ai"] is False
    assert result["status"] == "COMPLETED_FALLBACK"
    
    # Verify report still has mandatory label
    markdown = result["report_markdown"]
    assert MANDATORY_LABEL in markdown


def test_pipeline_empty_input():
    """Full pipeline with no data recorded."""
    input_data = {
        "tree_id": None,
        "species": None,
        "height_m": None,
        "trunk_diameter_cm": None,
        "tree_condition": None,
        "root_condition": None,
        "leaf_condition": None,
        "soil_condition": None,
        "erosion_signs": None,
        "water_condition": None,
        "physical_damage": None,
        "observations": None,
        "inspection_date": None,
        "inspector_name": None,
    }
    
    result, event = run_pipeline(input_data)
    
    # Verify condition is INSUFFICIENT DATA
    assert event["analysis"]["condition"]["level"] == "INSUFFICIENT DATA"
    assert event["analysis"]["risk"]["level"] == "LOW"
    
    # Verify render shows "Not recorded" everywhere
    markdown = result["report_markdown"]
    assert "INSUFFICIENT DATA" in markdown
    assert "Not recorded" in markdown
    assert MANDATORY_STATEMENT in markdown


def test_pipeline_severe_condition():
    """Full pipeline with severe condition triggers HIGH risk."""
    input_data = {
        "tree_id": "MNG-SEVERE",
        "species": "Rhizophora",
        "height_m": 8,
        "trunk_diameter_cm": 30,
        "tree_condition": "Critical",
        "root_condition": "Unstable, undercut or decayed roots",
        "leaf_condition": "Severe defoliation",
        "soil_condition": "Collapsing/slumping",
        "erosion_signs": "Severe erosion/undercutting",
        "water_condition": "Polluted or stagnant water",
        "physical_damage": "Severe",
        "observations": "Multiple critical issues detected.",
        "inspection_date": "2024-01-15",
        "inspector_name": "Expert",
    }
    
    result, event = run_pipeline(input_data)
    
    # Verify critical condition and high risk
    assert event["analysis"]["condition"]["level"] == "CRITICAL"
    assert event["analysis"]["risk"]["level"] == "HIGH"
    
    # Verify render
    markdown = result["report_markdown"]
    assert "CRITICAL" in markdown
    assert "HIGH" in markdown
    assert "Urgent" in markdown
