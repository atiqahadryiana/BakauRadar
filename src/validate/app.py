# BakauRadar – Step 2: Validate Information
# Lambda handler for input validation

import re
import datetime
from common.constants import REQUIRED, SCALES, FIELD_LABELS


def handler(event, _ctx):
    """
    Validate inspector input. Missing fields do not stop the flow,
    but invalid values (enum, format, range) are errors.
    
    A field is "supplied" if it is present in the input dict AND not null.
    """
    d = event.get("input", {})

    # 1. Check which fields are supplied (not null/None)
    missing = []
    for k in REQUIRED:
        v = d.get(k)
        # Treat None, empty string, and absent as "not supplied"
        if v is None or (isinstance(v, str) and v == ""):
            missing.append(FIELD_LABELS[k])

    # 2. Validate types and ranges
    errors = []

    for k in ("height_m", "trunk_diameter_cm", "gpsAccuracy", "elevation"):
        v = d.get(k)
        if v is not None:
            if not isinstance(v, (int, float)) or v < 0:
                errors.append(f"{FIELD_LABELS[k]} must be a number >= 0")
    
    # Validate latitude and longitude ranges
    lat = d.get("latitude")
    if lat is not None:
        if not isinstance(lat, (int, float)) or not (-90 <= lat <= 90):
            errors.append("Latitude must be between -90 and 90")
    
    lng = d.get("longitude")
    if lng is not None:
        if not isinstance(lng, (int, float)) or not (-180 <= lng <= 180):
            errors.append("Longitude must be between -180 and 180")

    # 3. Validate enum values
    for k, scale in SCALES.items():
        v = d.get(k)
        if v is not None and v not in scale:
            errors.append(
                f"{FIELD_LABELS[k]}: '{v}' is not an allowed value. Allowed: {', '.join(scale.keys())}"
            )

    # 4. Validate date format
    if d.get("inspection_date"):
        try:
            datetime.date.fromisoformat(d["inspection_date"])
        except (ValueError, TypeError):
            errors.append("Inspection date must be in YYYY-MM-DD format or null")

    # 5. Validate observations length
    if d.get("observations") and len(str(d["observations"])) > 2000:
        errors.append("Observations exceed 2000 characters")

    return {
        **event,
        "validation": {
            "is_complete": not missing and not errors,
            "completeness": f"{len(REQUIRED) - len(missing)}/{len(REQUIRED)}",
            "missing": missing,
            "errors": errors,
        },
    }
