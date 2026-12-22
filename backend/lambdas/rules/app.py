# BakauRadar – Steps 3–5: Rule Engine
# Deterministic condition classification, risk assessment, and action recommendation

import re
import sys
import os
# Add parent directory (lambdas/) to path so we can import shared
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.constants import SCALES, LEVELS, RISK_LEVELS, PEST_KEYWORDS


def sev(d, k):
    """Get severity (0-3) for a field, or None if not recorded."""
    v = d.get(k)
    if v is None:
        return None
    return SCALES[k].get(v)


def classify_condition(d):
    """
    Classify tree condition as HEALTHY, FAIR, POOR, or CRITICAL.
    
    Logic:
    1. Collect severity scores from all indicators (root, leaf, soil, erosion, damage).
    2. Count indicators with severity 3 (critical) and 2 (moderate).
    3. Compute evidence_level: 3 if ≥2 critical, 2 if 1 critical, 1 if ≥2 moderate or any > 0, else 0.
    4. If inspector recorded a condition level, combine: final = max(inspector_level, evidence_level).
    5. If no data recorded, return INSUFFICIENT DATA.
    """
    INDICATORS = ["root_condition", "leaf_condition", "soil_condition", "erosion_signs", "physical_damage"]

    scores = [sev(d, k) for k in INDICATORS if sev(d, k) is not None]
    n3 = scores.count(3)
    n2 = scores.count(2)

    # Compute evidence level
    if n3 >= 2:
        evidence_level = 3
    elif n3 == 1:
        evidence_level = 2
    elif n2 >= 2 or any(x > 0 for x in scores):
        evidence_level = 1
    else:
        evidence_level = 0

    # Get inspector's recorded condition
    inspector_level = sev(d, "tree_condition")

    # Combine
    if inspector_level is None and not scores:
        final_level = None  # Insufficient data
    elif inspector_level is None:
        final_level = evidence_level
    elif not scores:
        final_level = inspector_level
    else:
        final_level = max(inspector_level, evidence_level)

    return {
        "level": "INSUFFICIENT DATA" if final_level is None else LEVELS[final_level],
        "inspector_level": None if inspector_level is None else LEVELS[inspector_level],
        "evidence_level": None if not scores else LEVELS[evidence_level],
        "raised_by_evidence": inspector_level is not None and evidence_level > inspector_level,
        "score": final_level,
    }


def collect_domains(d):
    """
    Collect domain facts for Bedrock grounding.
    Use "Not recorded" when a field is null.
    """
    nr = "Not recorded"
    return {
        "root_health_exposure": d.get("root_condition") or nr,
        "leaf_health": d.get("leaf_condition") or nr,
        "trunk_condition": {
            "height_m": d.get("height_m"),
            "trunk_diameter_cm": d.get("trunk_diameter_cm"),
            "physical_damage": d.get("physical_damage") or nr,
        },
        "soil_stability": {
            "soil": d.get("soil_condition") or nr,
            "erosion": d.get("erosion_signs") or nr,
        },
        "environmental_stress": d.get("water_condition") or nr,
        "physical_damage": d.get("physical_damage") or nr,
    }


def assess_risk(d):
    """
    Compute preliminary risk level and factors.
    
    Risk factors and points:
    - Exposed roots: +severity
    - Soil erosion: +max(erosion_signs, soil_condition) severity
    - Root instability (severity 3): +2
    - Flooding exposure: +severity
    - Pest/disease symptoms (possible): +2 if keyword in observations, else +severity if leaf ≥ 2
    - Physical damage: +severity
    - Compound (roots AND erosion ≥ 2): +1
    
    Thresholds:
    - HIGH if points ≥ 6 OR any factor severity = 3
    - MEDIUM if points ≥ 3
    - LOW otherwise
    """
    factors = []
    pts = 0

    def add(name, severity, evidence, consequence):
        nonlocal pts
        if severity > 0:
            pts += severity
            factors.append(
                {
                    "name": name,
                    "severity": severity,
                    "evidence": evidence,
                    "consequence": consequence,
                }
            )

    rs = sev(d, "root_condition")
    es = sev(d, "erosion_signs")
    ss = sev(d, "soil_condition")
    ws = sev(d, "water_condition")
    ls = sev(d, "leaf_condition")
    ds = sev(d, "physical_damage")
    kw = bool(re.search(PEST_KEYWORDS, (d.get("observations") or "").lower()))

    if rs:
        add(
            "Exposed mangrove roots",
            rs,
            f"Root observation: {d['root_condition']}",
            "Reduced anchorage and nutrient uptake; vulnerability to scour and mechanical injury",
        )

    soil_s = max(es or 0, ss or 0)
    if soil_s:
        evidence_parts = [d.get("erosion_signs"), d.get("soil_condition")]
        evidence = "; ".join(x for x in evidence_parts if x)
        add(
            "Soil erosion",
            soil_s,
            evidence,
            "Progressive loss of substrate around the root zone that may worsen root exposure",
        )

    if rs == 3:
        add(
            "Root instability",
            2,
            "Roots recorded as unstable, undercut or decayed",
            "Possible loss of stability or partial uprooting; to be confirmed in the field",
        )

    if ws:
        add(
            "Flooding exposure",
            ws,
            f"Water condition: {d['water_condition']}",
            "Prolonged inundation or poor water quality may add physiological stress",
        )

    if (ls and ls >= 2) or kw:
        severity_val = 2 if kw else ls
        add(
            "Pest and disease symptoms (possible)",
            severity_val,
            "Pest/disease terms in observations" if kw else f"Leaf condition: {d['leaf_condition']}",
            "Cause undetermined; symptoms may reflect pests, disease or other stress",
        )

    if ds:
        add(
            "Environmental disturbance",
            ds,
            f"Physical damage: {d['physical_damage']}",
            "Wounds and disturbance may reduce vigour and allow secondary infection",
        )

    # Compound effect: exposed roots AND significant erosion
    if rs and es and es >= 2:
        pts += 1

    # Determine risk level
    max_severity = max([f["severity"] for f in factors], default=0)
    if pts >= 6 or max_severity == 3:
        level = "HIGH"
    elif pts >= 3:
        level = "MEDIUM"
    else:
        level = "LOW"

    priority_map = {
        "LOW": "Routine",
        "MEDIUM": "Priority – schedule targeted inspection",
        "HIGH": "Urgent – inspect as soon as practicable",
    }
    followup_map = {
        "LOW": "Within 6 months",
        "MEDIUM": "Within 3 months",
        "HIGH": "Within 2 weeks",
    }

    return {
        "level": level,
        "points": pts,
        "factors": factors,
        "priority": priority_map[level],
        "follow_up": followup_map[level],
    }


def recommend_actions(d, risk):
    """
    Generate baseline management actions based on rule engine results.
    These become the narrative context for Bedrock.
    """
    actions = {
        "immediate": [],
        "preventive": [],
        "soil_monitoring": [],
        "root_monitoring": [],
        "environmental_protection": [],
        "follow_up": [],
    }

    # Immediate actions depend on risk level
    if risk["level"] == "HIGH":
        actions["immediate"] = [
            "Dispatch a qualified environmental officer promptly to verify conditions",
            "Restrict foot traffic around the tree until verified",
        ]
    else:
        actions["immediate"] = [
            "No emergency action indicated by the recorded data; confirm during field verification"
        ]

    actions["preventive"] = [
        "Avoid trampling, vessel wash and debris build-up around the root zone",
        "Remove entangled litter without disturbing roots",
    ]

    actions["soil_monitoring"] = [
        "Install fixed reference markers and photograph at each visit",
        "Measure soil-level change at the same points each inspection",
    ]

    actions["root_monitoring"] = [
        "Photograph and describe root exposure at each visit; note undercutting"
    ]

    actions["environmental_protection"] = [
        "Maintain a disturbance buffer; watch for pollution and upstream changes"
    ]

    actions["follow_up"] = [f"Follow-up inspection: {risk['follow_up'].lower()}"]

    return actions


def handler(event, _ctx):
    """
    Classify condition, assess risk, and recommend actions.
    All levels are deterministic and cannot be changed by Bedrock.
    """
    d = event.get("input", {})

    condition = classify_condition(d)
    domains = collect_domains(d)
    risk = assess_risk(d)
    actions = recommend_actions(d, risk)

    return {
        **event,
        "analysis": {
            "condition": condition,
            "domains": domains,
            "risk": risk,
            "actions": actions,
        },
    }
