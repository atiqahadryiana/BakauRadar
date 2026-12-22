# BakauRadar – Step 6: Render Report
# Generate Markdown report from validated input, rule engine output, and narrative (AI or fallback)
# Store report back to DynamoDB and S3

import json
import os
import sys
import boto3
from datetime import date
# Add parent directory (lambdas/) to path so we can import shared
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.constants import MANDATORY_LABEL, MANDATORY_STATEMENT

_ddb = None
_s3 = None

TABLE = os.environ.get('TABLE', 'MangroveAssessments')
BUCKET = os.environ.get('BUCKET', 'bakauradar-reports-318095823588')


def _get_region():
    return os.environ.get('AWS_REGION') or os.environ.get('AWS_DEFAULT_REGION') or 'ap-southeast-5'


def _get_ddb():
    global _ddb
    if _ddb is None:
        _ddb = boto3.resource('dynamodb', region_name=_get_region())
    return _ddb


def _get_s3():
    global _s3
    if _s3 is None:
        _s3 = boto3.client('s3', region_name=_get_region())
    return _s3


def fallback_narrative(event):
    """
    Build narrative JSON deterministically when Bedrock is unavailable or post-check fails.
    Uses the same schema as AI output so template is identical.
    """
    d = event.get("input", {})
    a = event.get("analysis", {})
    cond = a.get("condition", {})
    risk = a.get("risk", {})
    factors = risk.get("factors", [])
    actions = a.get("actions", {})

    # Build condition explanation
    cond_level = cond.get("level")
    inspector_level = cond.get("inspector_level")
    evidence_level = cond.get("evidence_level")

    if cond_level == "INSUFFICIENT DATA":
        condition_explanation = (
            f"Tree {d.get('tree_id') or 'unidentified'} has insufficient recorded data for "
            "condition classification. Field verification is essential."
        )
    else:
        parts = [f"Tree {d.get('tree_id') or 'unidentified'} is classified as {cond_level}."]
        if inspector_level and evidence_level:
            if cond.get("raised_by_evidence"):
                parts.append(
                    f"The inspector recorded condition as {inspector_level}, but physical "
                    f"evidence (roots, erosion, leaves, soil) supports {evidence_level}."
                )
            else:
                parts.append(
                    f"The inspector recorded {inspector_level}; physical evidence "
                    f"confirms this assessment."
                )
        elif evidence_level:
            parts.append(
                f"This classification is based on physical evidence: {evidence_level} "
                "(recorded condition was not provided)."
            )
        condition_explanation = " ".join(parts)

    # Build domain findings
    domain_findings = []
    domains = a.get("domains", {})

    if domains.get("root_health_exposure") != "Not recorded":
        domain_findings.append(
            {
                "domain": "Root health and exposure",
                "finding": f"Roots: {domains.get('root_health_exposure')}",
            }
        )
    else:
        domain_findings.append(
            {"domain": "Root health and exposure", "finding": "Not recorded"}
        )

    if domains.get("leaf_health") != "Not recorded":
        domain_findings.append(
            {
                "domain": "Leaf condition",
                "finding": f"Leaves: {domains.get('leaf_health')}",
            }
        )
    else:
        domain_findings.append({"domain": "Leaf condition", "finding": "Not recorded"})

    soil_data = domains.get("soil_stability", {})
    if soil_data.get("soil") != "Not recorded" or soil_data.get("erosion") != "Not recorded":
        soil_parts = []
        if soil_data.get("soil") != "Not recorded":
            soil_parts.append(f"Soil: {soil_data.get('soil')}")
        if soil_data.get("erosion") != "Not recorded":
            soil_parts.append(f"Erosion: {soil_data.get('erosion')}")
        domain_findings.append(
            {
                "domain": "Soil stability and erosion",
                "finding": "; ".join(soil_parts) if soil_parts else "Not recorded",
            }
        )
    else:
        domain_findings.append(
            {"domain": "Soil stability and erosion", "finding": "Not recorded"}
        )

    trunk_data = domains.get("trunk_condition", {})
    trunk_parts = []
    if trunk_data.get("height_m") is not None:
        trunk_parts.append(f"Height {trunk_data.get('height_m')} m")
    if trunk_data.get("trunk_diameter_cm") is not None:
        trunk_parts.append(f"Diameter {trunk_data.get('trunk_diameter_cm')} cm")
    if trunk_data.get("physical_damage") != "Not recorded":
        trunk_parts.append(f"Damage: {trunk_data.get('physical_damage')}")
    domain_findings.append(
        {
            "domain": "Trunk condition",
            "finding": "; ".join(trunk_parts) if trunk_parts else "Not recorded",
        }
    )

    if domains.get("environmental_stress") != "Not recorded":
        domain_findings.append(
            {
                "domain": "Environmental stress (water)",
                "finding": f"Water condition: {domains.get('environmental_stress')}",
            }
        )
    else:
        domain_findings.append(
            {"domain": "Environmental stress (water)", "finding": "Not recorded"}
        )

    # Build risk explanation
    risk_explanation = (
        f"The preliminary risk is {risk.get('level')}. "
        f"This is based on {len(factors)} identified risk factor(s): "
        + (
            "; ".join([f["name"] for f in factors])
            if factors
            else "none identified from the supplied data"
        )
        + ". These are potential risks and must be verified in the field."
    )

    # Build potential risks list
    potential_risks = [
        {
            "name": f["name"],
            "evidence": f["evidence"],
            "potential_consequence": f.get("potential_consequence") or f.get("consequence", "To be determined"),
        }
        for f in factors
    ]
    if not potential_risks:
        potential_risks = [
            {
                "name": "No risk factors identified",
                "evidence": "Recorded data does not indicate risk",
                "potential_consequence": "Routine follow-up monitoring recommended",
            }
        ]

    # Build management actions
    management_actions = {
        "immediate": actions.get("immediate", []),
        "preventive": actions.get("preventive", []),
        "soil_monitoring": actions.get("soil_monitoring", []),
        "root_monitoring": actions.get("root_monitoring", []),
        "environmental_protection": actions.get("environmental_protection", []),
    }

    # Build conclusion
    conclusion = (
        f"This is a preliminary assessment based on {event.get('validation', {}).get('completeness', '0/14')} "
        "recorded data points. All findings must be verified by a qualified environmental officer during a "
        "field inspection."
    )

    return {
        "condition_explanation": condition_explanation,
        "domain_findings": domain_findings,
        "risk_explanation": risk_explanation,
        "potential_risks": potential_risks,
        "management_actions": management_actions,
        "conclusion": conclusion,
    }


def render_markdown(input_data, analysis_data, validation_data, narrative, fallback_used):
    """
    Render Markdown report from components.
    The mandatory label and statement are added programmatically, not by LLM.
    """
    today = date.today().isoformat()

    report_lines = [
        f"> **{MANDATORY_LABEL}**",
        f"> {MANDATORY_STATEMENT}",
        "",
        f"# Preliminary Mangrove Inspection and Risk Assessment – BakauRadar",
        f"*Generated on {today}" + (" · narrative generated by rule-based fallback" if fallback_used else "") + "*",
        "",
    ]

    # Section 1: Title
    report_lines.extend(
        [
            "## 1. Report Title",
            f"Preliminary Inspection and Risk Assessment – Tree {input_data.get('tree_id') or 'Unidentified'}",
            "",
        ]
    )

    # Section 2: Tree Identification
    report_lines.extend(
        [
            "## 2. Tree Identification",
            "| Item | Value |",
            "|---|---|",
            f"| Tree ID | {input_data.get('tree_id') or 'Not recorded'} |",
            f"| Inspection date | {input_data.get('inspection_date') or 'Not recorded'} |",
            f"| Inspector | {input_data.get('inspector_name') or 'Not recorded'} |",
            "",
        ]
    )

    # Section 3: Species Information
    report_lines.extend(
        [
            "## 3. Species Information",
            "| Item | Value |",
            "|---|---|",
            f"| Species | {input_data.get('species') or 'Not recorded'} |",
            f"| Height | {str(input_data.get('height_m')) + ' m' if input_data.get('height_m') is not None else 'Not recorded'} |",
            f"| Trunk diameter | {str(input_data.get('trunk_diameter_cm')) + ' cm' if input_data.get('trunk_diameter_cm') is not None else 'Not recorded'} |",
            "",
        ]
    )

    # Section 4: Inspection Findings
    report_lines.extend(
        [
            "## 4. Inspection Findings",
            "| Observation | Recorded value |",
            "|---|---|",
            f"| Overall condition (inspector) | {input_data.get('tree_condition') or 'Not recorded'} |",
            f"| Roots | {input_data.get('root_condition') or 'Not recorded'} |",
            f"| Leaves | {input_data.get('leaf_condition') or 'Not recorded'} |",
            f"| Soil | {input_data.get('soil_condition') or 'Not recorded'} |",
            f"| Signs of erosion | {input_data.get('erosion_signs') or 'Not recorded'} |",
            f"| Water | {input_data.get('water_condition') or 'Not recorded'} |",
            f"| Physical damage | {input_data.get('physical_damage') or 'Not recorded'} |",
            f"| Observations | {input_data.get('observations') or 'Not recorded'} |",
            "",
        ]
    )

    # Section 5: Tree Condition Assessment
    cond = analysis_data.get("condition", {})
    report_lines.extend(
        [
            "## 5. Tree Condition Assessment",
            f"**Classification: {cond.get('level')}**",
            "",
            narrative.get("condition_explanation", "No data"),
            "",
        ]
    )

    for finding in narrative.get("domain_findings", []):
        report_lines.append(f"- **{finding.get('domain')}:** {finding.get('finding')}")
    report_lines.append("")

    # Section 6: Preliminary Risk Assessment
    risk = analysis_data.get("risk", {})
    report_lines.extend(
        [
            "## 6. Preliminary Risk Assessment",
            f"**Preliminary risk: {risk.get('level')}** · Inspection priority: **{risk.get('priority')}**",
            "",
            narrative.get("risk_explanation", "No data"),
            "",
            "*Risk factors are potential hazards identified from the supplied observations. They are not confirmed damage.*",
            "",
        ]
    )

    # Section 7: Potential Risks
    report_lines.append("## 7. Potential Risks")
    for risk_item in narrative.get("potential_risks", []):
        report_lines.append(
            f"- **{risk_item.get('name')}** – {risk_item.get('evidence')}. "
            f"*Potential consequence:* {risk_item.get('potential_consequence')}"
        )
    report_lines.append("")

    # Section 8: Recommended Management Actions
    report_lines.append("## 8. Recommended Management Actions")
    actions = narrative.get("management_actions", {})
    action_titles = [
        ("Immediate actions", "immediate"),
        ("Preventive maintenance", "preventive"),
        ("Soil erosion monitoring", "soil_monitoring"),
        ("Root condition monitoring", "root_monitoring"),
        ("Environmental protection", "environmental_protection"),
    ]
    for title, key in action_titles:
        report_lines.append(f"**{title}**")
        for action in actions.get(key, []):
            report_lines.append(f"- {action}")
        report_lines.append("")

    # Section 9: Follow-up Inspection Schedule
    report_lines.extend(
        [
            "## 9. Follow-up Inspection Schedule",
            f"- Recommended follow-up: **{risk.get('follow_up')}**",
        ]
    )
    missing = validation_data.get("missing", [])
    if missing:
        report_lines.append(
            f"- Complete the unrecorded fields: {', '.join(missing)}."
        )
    report_lines.append("")

    # Section 10: Conclusion
    report_lines.extend(
        [
            "## 10. Conclusion",
            narrative.get("conclusion", "No data"),
            "",
            "---",
            f"> **{MANDATORY_LABEL} – NOT A SUBSTITUTE FOR FIELD VERIFICATION.**",
            f"> All findings, classifications and recommendations must be verified on site by a qualified environmental officer.",
        ]
    )

    return "\n".join(report_lines)


def handler(event, _ctx):
    """
    Render final report. Use AI narrative if available and post-check passed,
    otherwise use rule-based fallback.
    Store report back to DynamoDB and S3.
    """
    use_ai = event.get("narrative_ok") and event.get("postcheck", {}).get("passed")

    if use_ai:
        narrative = event.get("narrative", {})
    else:
        narrative = fallback_narrative(event)

    markdown = render_markdown(
        input_data=event.get("input", {}),
        analysis_data=event.get("analysis", {}),
        validation_data=event.get("validation", {}),
        narrative=narrative,
        fallback_used=not use_ai,
    )

    assessment_id = event.get("assessment_id")
    status = "COMPLETED" if use_ai else "COMPLETED_FALLBACK"

    if assessment_id:
        # Store to DynamoDB
        try:
            table = _get_ddb().Table(TABLE)
            table.update_item(
                Key={'assessment_id': assessment_id},
                UpdateExpression='SET #status = :status, report_markdown = :report, used_ai = :ai',
                ExpressionAttributeNames={
                    '#status': 'status',
                },
                ExpressionAttributeValues={
                    ':status': status,
                    ':report': markdown,
                    ':ai': use_ai,
                }
            )
        except Exception as e:
            print(f"Warning: Could not update DynamoDB: {str(e)}")

        # Store to S3
        try:
            key = f"{assessment_id}/report.md"
            _get_s3().put_object(
                Bucket=BUCKET,
                Key=key,
                Body=markdown,
                ContentType='text/markdown',
            )
        except Exception as e:
            print(f"Warning: Could not store to S3: {str(e)}")

    return {
        "assessment_id": assessment_id,
        "report_markdown": markdown,
        "used_ai": use_ai,
        "status": status,
    }
