# BakauRadar – Mangrove Inspection Constants
# AWS Bedrock Edition

SCALES = {
    "tree_condition": {
        "Healthy": 0,
        "Fair": 1,
        "Poor": 2,
        "Critical": 3,
    },
    "root_condition": {
        "Healthy, no exposure": 0,
        "Partially exposed roots": 1,
        "Extensively exposed roots": 2,
        "Unstable, undercut or decayed roots": 3,
    },
    "leaf_condition": {
        "Healthy": 0,
        "Minor discolouration": 1,
        "Significant yellowing/dieback": 2,
        "Severe defoliation": 3,
    },
    "soil_condition": {
        "Firm, stable": 0,
        "Soft or waterlogged": 1,
        "Loose or eroded": 2,
        "Collapsing/slumping": 3,
    },
    "erosion_signs": {
        "None observed": 0,
        "Minor signs": 1,
        "Visible erosion near the tree": 2,
        "Severe erosion/undercutting": 3,
    },
    "water_condition": {
        "Normal tidal regime": 0,
        "Frequent/prolonged flooding": 2,
        "Polluted or stagnant water": 2,
    },
    "physical_damage": {
        "None": 0,
        "Minor": 1,
        "Moderate": 2,
        "Severe": 3,
    },
}

LEVELS = ["HEALTHY", "FAIR", "POOR", "CRITICAL"]
RISK_LEVELS = ["LOW", "MEDIUM", "HIGH"]

REQUIRED = [
    "tree_id",
    "species",
    "height_m",
    "trunk_diameter_cm",
    "latitude",
    "longitude",
    "gpsAccuracy",
    "elevation",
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
]

FIELD_LABELS = {
    "tree_id": "Tree ID",
    "species": "Species",
    "height_m": "Tree height",
    "trunk_diameter_cm": "Trunk diameter",
    "latitude": "Latitude",
    "longitude": "Longitude",
    "gpsAccuracy": "GPS Accuracy",
    "elevation": "Elevation",
    "tree_condition": "Tree condition",
    "root_condition": "Root condition",
    "leaf_condition": "Leaf condition",
    "soil_condition": "Soil condition",
    "erosion_signs": "Signs of erosion",
    "water_condition": "Water condition",
    "physical_damage": "Physical damage",
    "observations": "Inspection observations",
    "inspection_date": "Inspection date",
    "inspector_name": "Inspector name",
}

PEST_KEYWORDS = r"pest|borer|fung|disease|gall|insect|rot\b|canker|lesion"

# Mandatory report labels (enforced at render time, not by LLM)
MANDATORY_LABEL = "PRELIMINARY AI-GENERATED ASSESSMENT"
MANDATORY_STATEMENT = "Field verification by a qualified environmental officer is required."
