# BakauRadar – Input and Output Schemas

INPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "tree_id": {"type": ["string", "null"]},
        "species": {"type": ["string", "null"]},
        "height_m": {"type": ["number", "null"], "minimum": 0},
        "trunk_diameter_cm": {"type": ["number", "null"], "minimum": 0},
        "tree_condition": {"type": ["string", "null"]},
        "root_condition": {"type": ["string", "null"]},
        "leaf_condition": {"type": ["string", "null"]},
        "soil_condition": {"type": ["string", "null"]},
        "erosion_signs": {"type": ["string", "null"]},
        "water_condition": {"type": ["string", "null"]},
        "physical_damage": {"type": ["string", "null"]},
        "observations": {"type": ["string", "null"], "maxLength": 2000},
        "inspection_date": {"type": ["string", "null"], "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}$|^$|^null$"},
        "inspector_name": {"type": ["string", "null"]},
    },
    "required": [
        "tree_id",
        "species",
        "height_m",
        "trunk_diameter_cm",
        "tree_condition",
        "root_condition",
        "leaf_condition",
        "soil_condition",
        "erosion_signs",
        "water_condition",
        "physical_damage",
        "observations",
        "inspection_date",
        "inspector_name",
    ],
}

# JSON schema for Bedrock tool use (Converse API)
NARRATIVE_SCHEMA = {
    "type": "object",
    "properties": {
        "condition_explanation": {"type": "string"},
        "domain_findings": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "domain": {"type": "string"},
                    "finding": {"type": "string"},
                },
                "required": ["domain", "finding"],
            },
        },
        "risk_explanation": {"type": "string"},
        "potential_risks": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "evidence": {"type": "string"},
                    "potential_consequence": {"type": "string"},
                },
                "required": ["name", "evidence", "potential_consequence"],
            },
        },
        "management_actions": {
            "type": "object",
            "properties": {
                "immediate": {"type": "array", "items": {"type": "string"}},
                "preventive": {"type": "array", "items": {"type": "string"}},
                "soil_monitoring": {"type": "array", "items": {"type": "string"}},
                "root_monitoring": {"type": "array", "items": {"type": "string"}},
                "environmental_protection": {"type": "array", "items": {"type": "string"}},
            },
            "required": [
                "immediate",
                "preventive",
                "soil_monitoring",
                "root_monitoring",
                "environmental_protection",
            ],
        },
        "conclusion": {"type": "string"},
    },
    "required": [
        "condition_explanation",
        "domain_findings",
        "risk_explanation",
        "potential_risks",
        "management_actions",
        "conclusion",
    ],
}
