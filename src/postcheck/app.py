# BakauRadar – Step 4: Post-Check
# Verify Bedrock output for fabrication, level changes, and banned phrases

import re
import json


BANNED_PHRASES = [
    r"\bconfirmed (damage|disease|infestation)\b",
    r"\bguarantee[ds]?\b",
    r"\bno risk\b",
    r"\bis (definitely|certainly) (diseased|dying|unstable)\b",
    r"\bwill (die|fail|collapse)\b",
]


def extract_numbers(text):
    """Extract all numeric values from text as strings."""
    return set(re.findall(r"\d+(?:\.\d+)?", text))


def handler(event, _ctx):
    """
    Post-check: verify that Bedrock output is safe and accurate.
    
    Checks:
    1. narrative_ok flag: if false, fail and use fallback.
    2. No invented numbers.
    3. Condition and risk levels unchanged.
    4. No banned overconfident phrases.
    5. Unrecorded fields must not appear as specific values.
    """

    # If narrative unavailable or Bedrock errored, fail and go to fallback
    if not event.get("narrative_ok"):
        return {
            **event,
            "postcheck": {
                "passed": False,
                "reasons": ["narrative unavailable or Bedrock error"],
            },
        }

    narrative = event.get("narrative", {})
    text = json.dumps(narrative, ensure_ascii=False)

    input_data = event.get("input", {})
    analysis_data = event.get("analysis", {})
    validation_data = event.get("validation", {})

    reasons = []

    # 1. Check for invented numbers
    allowed_numbers = extract_numbers(
        json.dumps(input_data)
        + json.dumps(analysis_data)
        + json.dumps(validation_data)
    )
    extra_numbers = extract_numbers(text) - allowed_numbers
    if extra_numbers:
        reasons.append(f"invented numbers: {sorted(extra_numbers)}")

    # 2. Verify condition level not changed
    expected_condition = analysis_data.get("condition", {}).get("level")
    if expected_condition and expected_condition != "INSUFFICIENT DATA":
        # Check that the narrative doesn't claim a different condition
        for other_level in ["HEALTHY", "FAIR", "POOR", "CRITICAL"]:
            if other_level != expected_condition:
                # Look for patterns like "classified as FAIR" or "condition is POOR"
                if re.search(
                    rf"(classif\w*|condition|assessment)[^.]*\b{other_level}\b",
                    text,
                    re.IGNORECASE,
                ):
                    reasons.append(
                        f"condition level changed to {other_level}, expected {expected_condition}"
                    )

    # 3. Verify risk level not changed
    expected_risk = analysis_data.get("risk", {}).get("level")
    if expected_risk:
        for other_risk in ["LOW", "MEDIUM", "HIGH"]:
            if other_risk != expected_risk:
                if re.search(rf"risk[^.]*\b{other_risk}\b", text, re.IGNORECASE):
                    reasons.append(
                        f"risk level changed to {other_risk}, expected {expected_risk}"
                    )

    # 4. Check for banned overconfident phrases
    for phrase_pattern in BANNED_PHRASES:
        if re.search(phrase_pattern, text, re.IGNORECASE):
            reasons.append(f"banned phrase detected: {phrase_pattern}")

    # 5. Check for specific values in unrecorded fields
    missing = validation_data.get("missing", [])
    if not input_data.get("inspection_date") and re.search(r"\b\d{4}-\d{2}-\d{2}\b", text):
        reasons.append("specific date appears but was not recorded")

    if not input_data.get("height_m") and re.search(r"\b\d+\s*m(?:eters?)?\b", text):
        # Only fail if explicitly mentioning height as a specific recorded value
        # Narrative might mention "height not recorded", which is OK
        if "not recorded" not in text.lower() or re.search(r"\d+\s*m.*height", text, re.IGNORECASE):
            reasons.append("specific height appears but was not recorded")

    return {
        **event,
        "postcheck": {
            "passed": not reasons,
            "reasons": reasons,
        },
    }
