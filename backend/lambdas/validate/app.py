# BakauRadar – Step 2: Validate Information
# Lambda handler for input validation

import re
import datetime
import sys
import os
# Add parent directory (lambdas/) to path so we can import shared
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.constants import REQUIRED, SCALES, FIELD_LABELS


def _is_number(val):
    return isinstance(val, (int, float)) and not isinstance(val, bool)


def _coerce_optional_number(val):
    """Treat empty string as None; parse numeric strings for web form inputs."""
    if val is None or (isinstance(val, str) and val.strip() == ""):
        return None
    if _is_number(val):
        return val
    if isinstance(val, str):
        try:
            return float(val.strip())
        except ValueError:
            return val
    return val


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
    extra_labels = {
        "gpsAccuracy": "GPS accuracy",
        "elevation": "Elevation",
        "latitude": "Latitude",
        "longitude": "Longitude",
    }

    for k in ("height_m", "trunk_diameter_cm", "gpsAccuracy"):
        v = _coerce_optional_number(d.get(k))
        if v is not None:
            if not _is_number(v) or v < 0:
                label = FIELD_LABELS.get(k) or extra_labels.get(k, k)
                errors.append(f"{label} must be a number >= 0")

    elev = _coerce_optional_number(d.get("elevation"))
    if elev is not None:
        if not _is_number(elev):
            errors.append("Elevation must be a number")

    # Validate latitude and longitude ranges
    lat = _coerce_optional_number(d.get("latitude"))
    if lat is not None:
        if not _is_number(lat) or not (-90 <= lat <= 90):
            errors.append("Latitude must be between -90 and 90")

    lng = _coerce_optional_number(d.get("longitude"))
    if lng is not None:
        if not _is_number(lng) or not (-180 <= lng <= 180):
            errors.append("Longitude must be between -180 and 180")

    # 3. Validate enum values
    for k, scale in SCALES.items():
        v = d.get(k)
        if v is not None and v != "" and v not in scale:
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
