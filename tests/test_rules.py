# BakauRadar – Unit Tests: Rule Engine

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

from rules.app import handler as rules_handler, classify_condition, assess_risk
import pytest


def test_mng001_demo_condition():
    """
    MNG-001: Fair (1) + Partially exposed (1) + Healthy leaves (0) + Visible erosion (2)
    Evidence: n3=0, n2=1 → evidence_level=1 (FAIR)
    Inspector: Fair (1)
    Final: max(1, 1) = 1 = FAIR
    """
    event = {
        "input": {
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
        },
        "validation": {
            "is_complete": False,
            "completeness": "6/14",
            "missing": ["Tree height", "Trunk diameter", "Soil condition", "Water condition",
                       "Physical damage", "Inspection observations", "Inspection date", "Inspector name"],
            "errors": [],
        },
    }
    result = rules_handler(event, None)
    cond = result["analysis"]["condition"]
    assert cond["level"] == "FAIR"
    assert cond["inspector_level"] == "FAIR"
    assert cond["evidence_level"] == "FAIR"


def test_mng001_demo_risk():
    """
    MNG-001: Exposed roots (1) + erosion (2) → 1+2=3
    Compound: roots AND erosion ≥ 2 → +1 = 4 points
    4 >= 3 → MEDIUM
    """
    event = {
        "input": {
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
        },
        "validation": {
            "is_complete": False,
            "completeness": "6/14",
            "missing": [],
            "errors": [],
        },
    }
    result = rules_handler(event, None)
    risk = result["analysis"]["risk"]
    assert risk["level"] == "MEDIUM"
    assert risk["points"] >= 3
    assert risk["priority"] == "Priority – schedule targeted inspection"
    assert risk["follow_up"] == "Within 3 months"


def test_empty_input_insufficient_data():
    """All fields null → INSUFFICIENT DATA condition, LOW risk."""
    event = {
        "input": {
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
        },
        "validation": {"is_complete": False, "completeness": "0/14", "missing": [], "errors": []},
    }
    result = rules_handler(event, None)
    cond = result["analysis"]["condition"]
    risk = result["analysis"]["risk"]
    assert cond["level"] == "INSUFFICIENT DATA"
    assert risk["level"] == "LOW"


def test_severe_roots_critical_condition():
    """Unstable roots (severity 3) + other factors → CRITICAL."""
    event = {
        "input": {
            "tree_id": "MNG-002",
            "species": "Rhizophora",
            "height_m": 15,
            "trunk_diameter_cm": 60,
            "tree_condition": "Critical",
            "root_condition": "Unstable, undercut or decayed roots",  # severity 3
            "leaf_condition": "Severe defoliation",  # severity 3
            "soil_condition": "Collapsing/slumping",  # severity 3
            "erosion_signs": "Severe erosion/undercutting",  # severity 3
            "water_condition": "Polluted or stagnant water",  # severity 2
            "physical_damage": "Severe",  # severity 3
            "observations": "Multiple critical indicators",
            "inspection_date": "2024-01-15",
            "inspector_name": "Bob",
        },
        "validation": {"is_complete": True, "completeness": "14/14", "missing": [], "errors": []},
    }
    result = rules_handler(event, None)
    cond = result["analysis"]["condition"]
    risk = result["analysis"]["risk"]
    assert cond["level"] == "CRITICAL"
    assert risk["level"] == "HIGH"  # points >= 6 or max_severity == 3


def test_inspector_underrates_evidence_overrides():
    """
    Inspector says Healthy, but evidence is severe.
    Evidence should raise the classification.
    """
    event = {
        "input": {
            "tree_id": "MNG-003",
            "species": "Rhizophora",
            "height_m": 10,
            "trunk_diameter_cm": 50,
            "tree_condition": "Healthy",  # inspector underrates
            "root_condition": "Extensively exposed roots",  # severity 2
            "leaf_condition": "Significant yellowing/dieback",  # severity 2
            "soil_condition": "Loose or eroded",  # severity 2
            "erosion_signs": "Severe erosion/undercutting",  # severity 3
            "water_condition": "Frequent/prolonged flooding",  # severity 2
            "physical_damage": "Moderate",  # severity 2
            "observations": "Multiple moderate/severe indicators",
            "inspection_date": "2024-01-15",
            "inspector_name": "Charlie",
        },
        "validation": {"is_complete": True, "completeness": "14/14", "missing": [], "errors": []},
    }
    result = rules_handler(event, None)
    cond = result["analysis"]["condition"]
    assert cond["inspector_level"] == "HEALTHY"
    assert cond["raised_by_evidence"] is True
    # Evidence: n3=1 → evidence_level=2 (POOR)
    # Final: max(0, 2) = 2 = POOR
    assert cond["level"] == "POOR"


def test_pest_keyword_adds_risk():
    """'borer' in observations adds pest/disease factor."""
    event = {
        "input": {
            "tree_id": "MNG-004",
            "species": "Rhizophora",
            "height_m": 10,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Healthy, no exposure",  # severity 0
            "leaf_condition": "Healthy",  # severity 0
            "soil_condition": "Firm, stable",  # severity 0
            "erosion_signs": "Minor signs",  # severity 1
            "water_condition": "Normal tidal regime",  # severity 0
            "physical_damage": "Minor",  # severity 1
            "observations": "Wood borer activity observed on trunk",  # keyword present
            "inspection_date": "2024-01-15",
            "inspector_name": "Dave",
        },
        "validation": {"is_complete": True, "completeness": "14/14", "missing": [], "errors": []},
    }
    result = rules_handler(event, None)
    risk = result["analysis"]["risk"]
    # Base: erosion (1) + damage (1) = 2 points
    # Pest keyword: +2 (not <= 2) = 4 points
    # 4 >= 3 → MEDIUM
    assert risk["level"] == "MEDIUM"
    assert any(f["name"] == "Pest and disease symptoms (possible)" for f in risk["factors"])


def test_pest_keyword_found_via_regex():
    """Test various pest keywords."""
    for keyword in ["pest", "disease", "fungal", "borer", "gall", "rot", "canker"]:
        event = {
            "input": {
                "tree_id": "TEST",
                "species": "Rhizophora",
                "height_m": 10,
                "trunk_diameter_cm": 50,
                "tree_condition": "Healthy",
                "root_condition": "Healthy, no exposure",
                "leaf_condition": "Healthy",
                "soil_condition": "Firm, stable",
                "erosion_signs": "None observed",
                "water_condition": "Normal tidal regime",
                "physical_damage": "None",
                "observations": f"Tree shows signs of {keyword} activity",
                "inspection_date": "2024-01-15",
                "inspector_name": "Test",
            },
            "validation": {"is_complete": True, "completeness": "14/14", "missing": [], "errors": []},
        }
        result = rules_handler(event, None)
        risk = result["analysis"]["risk"]
        assert any("pest" in f["name"].lower() and "disease" in f["name"].lower()
                   for f in risk["factors"]), f"Keyword {keyword} should add pest factor"


def test_no_risk_factors_low_risk():
    """Healthy tree with no risk factors → LOW risk."""
    event = {
        "input": {
            "tree_id": "MNG-HEALTHY",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 40,
            "tree_condition": "Healthy",
            "root_condition": "Healthy, no exposure",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "None observed",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "Tree in excellent condition",
            "inspection_date": "2024-01-15",
            "inspector_name": "Eve",
        },
        "validation": {"is_complete": True, "completeness": "14/14", "missing": [], "errors": []},
    }
    result = rules_handler(event, None)
    risk = result["analysis"]["risk"]
    assert risk["level"] == "LOW"
    assert risk["points"] == 0
    assert len(risk["factors"]) == 0
