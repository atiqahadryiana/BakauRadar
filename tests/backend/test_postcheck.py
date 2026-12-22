# BakauRadar – Unit Tests: Post-Check

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

from postcheck.app import handler as postcheck_handler
import pytest


def test_narrative_unavailable():
    """narrative_ok=False → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {"condition": {"level": "FAIR"}, "risk": {"level": "MEDIUM"}},
        "narrative_ok": False,
        "narrative": None,
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert "unavailable" in result["postcheck"]["reasons"][0].lower()


def test_valid_narrative_passes():
    """Valid narrative from AI passes all checks."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 50,
            "inspection_date": "2024-01-15",
        },
        "validation": {"missing": ["Observations"], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM", "factors": [{"name": "Test", "severity": 1}]},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree MNG-001 is classified as FAIR.",
            "domain_findings": [{"domain": "Roots", "finding": "Partially exposed"}],
            "risk_explanation": "Preliminary risk is MEDIUM.",
            "potential_risks": [
                {
                    "name": "Test risk",
                    "evidence": "Observed condition",
                    "potential_consequence": "May worsen",
                }
            ],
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
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is True
    assert result["postcheck"]["reasons"] == []


def test_invented_number_fails():
    """Narrative invents a number not in input → post-check fails."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 12,
            "trunk_diameter_cm": 50,
            "inspection_date": "2024-01-15",
        },
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree is 999 m tall.",  # 999 is not in input or date
            "domain_findings": [],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("invented" in r.lower() for r in result["postcheck"]["reasons"])


def test_condition_level_changed_fails():
    """Narrative claims POOR when rule engine says FAIR → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree is classified as POOR.",  # Changed from FAIR
            "domain_findings": [],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("condition level changed" in r.lower() for r in result["postcheck"]["reasons"])


def test_risk_level_changed_fails():
    """Narrative claims LOW when rule engine says MEDIUM → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree is classified as FAIR.",
            "domain_findings": [],
            "risk_explanation": "The risk level is LOW.",  # Changed from MEDIUM
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("risk level changed" in r.lower() for r in result["postcheck"]["reasons"])


def test_banned_phrase_confirmed_damage():
    """'confirmed damage' is banned → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree has confirmed damage to the trunk.",  # Banned
            "domain_findings": [],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("banned phrase" in r.lower() for r in result["postcheck"]["reasons"])


def test_banned_phrase_confirmed_disease():
    """'confirmed disease' is banned → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "POOR"},
            "risk": {"level": "HIGH"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree has confirmed disease affecting the canopy.",  # Banned
            "domain_findings": [],
            "risk_explanation": "Risk is HIGH.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("banned phrase" in r.lower() for r in result["postcheck"]["reasons"])


def test_banned_phrase_guarantee():
    """'guarantee' is banned → post-check fails."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "We guarantee the tree is stable.",  # Banned
            "domain_findings": [],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is False
    assert any("banned phrase" in r.lower() for r in result["postcheck"]["reasons"])


def test_unrecorded_date_in_narrative():
    """Specific date in narrative when inspection_date is null → post-check fails."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "inspection_date": None,  # Not recorded
        },
        "validation": {"missing": ["Inspection date"], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Inspected on 2024-01-15 during site visit.",  # Date appears but not recorded
            "domain_findings": [],
            "risk_explanation": "Risk is MEDIUM.",
            "potential_risks": [],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    # This should catch the date pattern 2024-01-15
    assert result["postcheck"]["passed"] is False
    assert any("date appears but was not recorded" in r.lower() for r in result["postcheck"]["reasons"])


def test_potential_phrasing_allowed():
    """'potential', 'may', 'possible' phrasings are allowed."""
    event = {
        "input": {"tree_id": "MNG-001"},
        "validation": {"missing": [], "errors": []},
        "analysis": {
            "condition": {"level": "FAIR"},
            "risk": {"level": "MEDIUM"},
        },
        "narrative_ok": True,
        "narrative": {
            "condition_explanation": "Tree may show signs of potential stress.",  # OK: 'may' and 'potential'
            "domain_findings": [],
            "risk_explanation": "There is a possible risk of root exposure.",  # OK: 'possible'
            "potential_risks": [
                {
                    "name": "Root exposure",
                    "evidence": "Partially exposed",
                    "potential_consequence": "Could worsen over time",  # OK: 'could'
                }
            ],
            "management_actions": {
                "immediate": [],
                "preventive": [],
                "soil_monitoring": [],
                "root_monitoring": [],
                "environmental_protection": [],
            },
            "conclusion": "No data",
        },
    }
    result = postcheck_handler(event, None)
    assert result["postcheck"]["passed"] is True
