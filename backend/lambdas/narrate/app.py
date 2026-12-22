# BakauRadar – Step 3b: Narrate
# Call Bedrock Converse API to generate narrative with tool use
# Falls back to rule-based narrative if Bedrock unavailable

import os
import json
import sys
# Add parent directory (lambdas/) to path so we can import shared
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    import boto3
    from botocore.config import Config
    HAS_BOTO3 = True
except ImportError:
    HAS_BOTO3 = False

from shared.schema import NARRATIVE_SCHEMA


SYSTEM_PROMPT = """You are the report-writing component of BakauRadar, a mangrove tree inspection support tool.
You write in professional environmental management language.

You receive a JSON object containing:
- The inspector's submitted data
- The computed condition classification (HEALTHY, FAIR, POOR, CRITICAL, or INSUFFICIENT DATA)
- The computed preliminary risk level (LOW, MEDIUM, HIGH)
- Domain facts (tree measurements, root/leaf/soil conditions)
- Baseline management actions

STRICT RULES
1. Use ONLY information provided in the JSON. Never invent measurements, observations, dates, names, locations, causes, species traits or field findings.
2. A value of null or "Not recorded" means it was NOT recorded. Write "not recorded" or "insufficient data" explicitly. Never guess or estimate.
3. The condition classification, risk level, inspection priority and follow-up interval are FIXED. Repeat them exactly. Never change, soften or re-derive them.
4. Risks are POTENTIAL risks. Use words such as "potential", "may", "possible", "could". Never state that damage, disease, instability or flooding impact is confirmed unless the inspector's data explicitly records it.
5. Do not diagnose pests or diseases. You may only note that symptoms are possible and require specialist identification.
6. Management actions: start from baseline_actions. You may rephrase and add practical, conservation-oriented actions that follow directly from the recorded findings. Do not add actions that rely on facts not provided. Never recommend chemical treatment.
7. Keep each field concise, factual and specific to the supplied data.
8. Always submit your answer by calling the submit_narrative tool. Do not write any other text.
"""


def bedrock_narrate(payload):
    """Call Bedrock Converse API with tool use."""
    if not HAS_BOTO3:
        raise RuntimeError("boto3 not installed; running in local/test mode")

    model_id = os.environ.get("MODEL_ID")
    if not model_id:
        raise ValueError("MODEL_ID environment variable not set")

    brt = boto3.client(
        "bedrock-runtime",
        region_name=os.environ.get("AWS_REGION", "ap-southeast-1"),
        config=Config(retries={"max_attempts": 2, "mode": "standard"}, read_timeout=60),
    )

    kwargs = {
        "modelId": model_id,
        "system": [{"text": SYSTEM_PROMPT}],
        "messages": [{"role": "user", "content": [{"text": json.dumps(payload, ensure_ascii=False)}]}],
        "inferenceConfig": {"maxTokens": 1500, "temperature": 0.2},
        "toolConfig": {
            "tools": [
                {
                    "toolSpec": {
                        "name": "submit_narrative",
                        "description": "Submit the narrative sections of the preliminary assessment report.",
                        "inputSchema": {"json": NARRATIVE_SCHEMA},
                    }
                }
            ],
            "toolChoice": {"tool": {"name": "submit_narrative"}},
        },
    }

    # Add guardrail if configured
    guardrail_id = os.environ.get("GUARDRAIL_ID")
    if guardrail_id:
        kwargs["guardrailConfig"] = {
            "guardrailIdentifier": guardrail_id,
            "guardrailVersion": os.environ.get("GUARDRAIL_VERSION", "DRAFT"),
        }

    resp = brt.converse(**kwargs)

    # Extract tool use output
    for block in resp.get("output", {}).get("message", {}).get("content", []):
        if "toolUse" in block:
            narrative = block["toolUse"].get("input", {})
            usage = resp.get("usage", {})
            return narrative, usage, resp.get("stopReason")

    raise RuntimeError("No tool use output from Bedrock")


def handler(event, _ctx):
    """
    Call Bedrock to generate narrative. If Bedrock is unavailable or errors,
    still return a successful event with narrative_ok=False so the state machine
    routes to fallback rendering.
    """
    payload = {
        "tree_input": event.get("input", {}),
        "missing_fields": event.get("validation", {}).get("missing", []),
        "condition": event.get("analysis", {}).get("condition", {}),
        "risk": {
            k: event.get("analysis", {}).get("risk", {})[k]
            for k in ("level", "priority", "follow_up", "factors")
        },
        "domains": event.get("analysis", {}).get("domains", {}),
        "baseline_actions": event.get("analysis", {}).get("actions", {}),
    }

    try:
        narrative, usage, stop_reason = bedrock_narrate(payload)
        return {
            **event,
            "narrative": narrative,
            "narrative_ok": True,
            "usage": usage,
            "stop_reason": stop_reason,
        }
    except Exception as e:
        # Log error and return failed state
        error_msg = str(e)[:300]
        print(f"Bedrock error: {error_msg}")
        return {
            **event,
            "narrative": None,
            "narrative_ok": False,
            "narrate_error": error_msg,
        }
