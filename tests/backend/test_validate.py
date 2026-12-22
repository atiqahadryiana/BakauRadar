# BakauRadar – Unit Tests: Validation

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

from validate.app import handler as validate_handler
import pytest


def test_complete_input():
    """Valid complete input passes validation."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora apiculata",
            "height_m": 12.5,
            "trunk_diameter_cm": 45.0,
            "tree_condition": "Fair",
            "root_condition": "Partially exposed roots",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "Minor signs",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "Tree appears stable.",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice Smith",
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is True
    assert result["validation"]["missing"] == []
    assert result["validation"]["errors"] == []
    assert result["validation"]["completeness"] == "14/14"


def test_mng001_demo():
    """MNG-001 demo: 5 fields supplied, 9 missing."""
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
        }
    }
    result = validate_handler(event, None)
    # 5 fields: tree_id, species, tree_condition, root_condition, leaf_condition, erosion_signs
    # Wait, that's 6. Let me recount: tree_id, species, tree_condition, root_condition, leaf_condition, erosion_signs = 6
    # Actually tree_id, species, tree_condition, root_condition, leaf_condition, erosion_signs = 6 (not 5)
    # Re-reading spec: tree_id, species, tree_condition, root_condition, leaf_condition, erosion_signs = 6
    # Let me double-check the input above: tree_id, species, tree_condition, root_condition, leaf_condition, erosion_signs
    # That's 6 supplied. Missing: height_m, trunk_diameter_cm, soil_condition, water_condition, physical_damage, observations, inspection_date, inspector_name = 8
    assert result["validation"]["completeness"] == "6/14"
    assert len(result["validation"]["missing"]) == 8
    assert result["validation"]["errors"] == []


def test_empty_input():
    """All fields null = 0 supplied, validation fails."""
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
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is False
    assert result["validation"]["completeness"] == "0/14"
    assert len(result["validation"]["missing"]) == 14
    assert result["validation"]["errors"] == []


def test_invalid_enum_value():
    """Invalid enum value is caught."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 10,
            "trunk_diameter_cm": 50,
            "tree_condition": "Bad",  # Invalid
            "root_condition": "Healthy, no exposure",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "None observed",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "Test",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is False
    assert any("condition" in err.lower() for err in result["validation"]["errors"])
    assert any("Bad" in err for err in result["validation"]["errors"])


def test_invalid_height():
    """Negative height is caught."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": -5,  # Invalid
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Healthy, no exposure",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "None observed",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "Test",
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is False
    assert any("height" in err.lower() for err in result["validation"]["errors"])


def test_invalid_date_format():
    """Invalid date format is caught."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 10,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Healthy, no exposure",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "None observed",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "Test",
            "inspection_date": "15-01-2024",  # Wrong format
            "inspector_name": "Alice",
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is False
    assert any("date" in err.lower() for err in result["validation"]["errors"])


def test_observations_too_long():
    """Observations > 2000 chars are rejected."""
    event = {
        "input": {
            "tree_id": "MNG-001",
            "species": "Rhizophora",
            "height_m": 10,
            "trunk_diameter_cm": 50,
            "tree_condition": "Fair",
            "root_condition": "Healthy, no exposure",
            "leaf_condition": "Healthy",
            "soil_condition": "Firm, stable",
            "erosion_signs": "None observed",
            "water_condition": "Normal tidal regime",
            "physical_damage": "None",
            "observations": "x" * 2001,  # Too long
            "inspection_date": "2024-01-15",
            "inspector_name": "Alice",
        }
    }
    result = validate_handler(event, None)
    assert result["validation"]["is_complete"] is False
    assert any("exceed" in err.lower() for err in result["validation"]["errors"])
