# BakauRadar – AI Mangrove Inspection and Preliminary Risk Assessment Flow
## AWS Bedrock Implementation Specification

**Document type:** Software build specification (AWS Bedrock edition)
**Status:** Academic prototype
**Mandatory label on every report:** `PRELIMINARY AI-GENERATED ASSESSMENT`
**Mandatory statement:** *Field verification by a qualified environmental officer is required.*

> **Before you build:** Model IDs, regional availability, quotas and pricing in Amazon Bedrock change over time. This document therefore never hard-codes a model. Pick a model in the Bedrock console (Model access / model catalog), copy its **model ID or inference profile ID**, and put it in the `MODEL_ID` environment variable.

---

## 1. Purpose and Design Principles

Automate mangrove tree inspection intake, condition analysis, preliminary risk assessment and professional report generation using **only data supplied by the inspector**.

| # | Principle | How it is enforced on AWS |
|---|---|---|
| 1 | **No fabrication** | Missing fields stay `null` → "Not recorded". The Bedrock prompt forbids invention and a post-check rejects any number or level not in the input. |
| 2 | **Potential, not confirmed** | Prompt rules + banned-phrase check + Bedrock Guardrails. |
| 3 | **Deterministic levels, AI narrative** | Condition (HEALTHY…CRITICAL) and risk (LOW…HIGH) are computed by a rule engine in Lambda. Bedrock only writes the explanation; it cannot change the levels. |
| 4 | **Human in the loop** | Every report carries the label and the field-verification statement; the post-check fails the run if they are missing. |

---

## 2. Target Architecture

```
 Inspector (web form / mobile / curl)
        │  POST /assessments
        ▼
 ┌───────────────┐
 │ API Gateway   │──▶ Lambda: submit ──▶ Step Functions (Standard)
 └───────────────┘                          │
                                            ▼
   ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐
   │1 Validate   │─▶│2 Rule engine │─▶│3 Bedrock     │─▶│4 Post-check     │
   │  Lambda     │  │  condition + │  │  Converse API│  │  Lambda         │
   │             │  │  risk +      │  │  + Guardrail │  │  (fabrication / │
   │             │  │  actions     │  │  (narrative) │  │   label checks) │
   └─────────────┘  └──────────────┘  └──────────────┘  └───────┬─────────┘
                                                                │ pass         fail → fallback template
                                                                ▼
                                          ┌──────────────────────────────┐
                                          │5 Render report (Lambda)      │
                                          │  Markdown (+ optional PDF)   │
                                          └───────┬──────────────┬───────┘
                                                  ▼              ▼
                                           S3 (reports)   DynamoDB (records)
```

### 2.1 Services

| Service | Role |
|---|---|
| **Amazon Bedrock (Converse API)** | Generates the narrative sections as schema-constrained JSON via tool use. |
| **Bedrock Guardrails** | Content filters, denied topics, optional contextual-grounding check. |
| **AWS Step Functions** | Orchestrates the six workflow steps, retries and failure paths. |
| **AWS Lambda (Python 3.12)** | One function per step. |
| **API Gateway (HTTP API)** | Public/secured entry point. |
| **DynamoDB** | Stores inspection input, results, status, timestamps. |
| **S3** | Stores generated reports (SSE-KMS, versioning on). |
| **CloudWatch Logs** | Logs and metrics. |
| **IAM / KMS / Cognito (optional)** | Least-privilege roles, encryption, user authentication. |
| *Optional* **Amplify / Streamlit on App Runner** | Front-end form and report viewer. |

> **Alternative for a low-code demo:** Amazon Bedrock Flows can chain prompt nodes and Lambda nodes visually. The Step Functions design above is recommended because the deterministic rule engine and post-checks are easier to test and audit in code.

---

## 3. Repository Structure

```
mangrovecare-bedrock/
├── README.md
├── template.yaml                 # AWS SAM template (infra as code)
├── statemachine.asl.json         # Step Functions definition
├── src/
│   ├── common/
│   │   ├── constants.py          # scales, thresholds, labels
│   │   └── schema.py             # input schema + JSON schema for Bedrock tool
│   ├── submit/app.py             # API handler → starts execution
│   ├── validate/app.py           # Step 2
│   ├── rules/app.py              # Steps 3–5 (condition, risk, actions)
│   ├── narrate/app.py            # Bedrock Converse call
│   ├── postcheck/app.py          # guardrail-style verification
│   └── render/app.py             # Step 6 report builder
├── templates/report.md.j2
├── prompts/system_prompt.txt
├── tests/
│   ├── test_rules.py
│   ├── test_postcheck.py
│   └── events/mng001.json
└── examples/mng001_report.md
```

---

## 4. STEP 1 – Collect Tree Information

### 4.1 API contract

`POST /assessments`

```json
{
  "tree_id": "MNG-001",
  "species": "Rhizophora apiculata",
  "height_m": null,
  "trunk_diameter_cm": null,
  "tree_condition": "Fair",
  "root_condition": "Partially exposed roots",
  "leaf_condition": "Healthy",
  "soil_condition": null,
  "erosion_signs": "Visible erosion near the tree",
  "water_condition": null,
  "physical_damage": null,
  "observations": null,
  "inspection_date": null,
  "inspector_name": null
}
```

Response: `202 Accepted` with `{"assessment_id": "<uuid>", "status": "RUNNING"}`. Poll `GET /assessments/{id}` for the result and a pre-signed S3 URL to the report.

### 4.2 Fields

| Field | Key | Type | Required |
|---|---|---|---|
| Tree ID | `tree_id` | string | Yes |
| Mangrove species | `species` | string | Yes |
| Tree height (m) | `height_m` | number ≥ 0 | Yes |
| Trunk diameter (cm) | `trunk_diameter_cm` | number ≥ 0 | Yes |
| Tree condition | `tree_condition` | enum | Yes |
| Root condition | `root_condition` | enum | Yes |
| Leaf condition | `leaf_condition` | enum | Yes |
| Soil condition | `soil_condition` | enum | Yes |
| Signs of erosion | `erosion_signs` | enum | Yes |
| Water condition | `water_condition` | enum | Yes |
| Physical damage | `physical_damage` | enum | Yes |
| Inspection observations | `observations` | text (≤ 2,000 chars) | Yes |
| Inspection date | `inspection_date` | `YYYY-MM-DD` | Yes |
| Inspector name | `inspector_name` | string | Yes |

Every field may be `null` (not recorded).

### 4.3 Controlled vocabularies (`src/common/constants.py`)

Severity: `0` none · `1` minor · `2` moderate · `3` severe.

```python
SCALES = {
  "tree_condition":  {"Healthy":0, "Fair":1, "Poor":2, "Critical":3},
  "root_condition":  {"Healthy, no exposure":0, "Partially exposed roots":1,
                      "Extensively exposed roots":2, "Unstable, undercut or decayed roots":3},
  "leaf_condition":  {"Healthy":0, "Minor discolouration":1,
                      "Significant yellowing/dieback":2, "Severe defoliation":3},
  "soil_condition":  {"Firm, stable":0, "Soft or waterlogged":1,
                      "Loose or eroded":2, "Collapsing/slumping":3},
  "erosion_signs":   {"None observed":0, "Minor signs":1,
                      "Visible erosion near the tree":2, "Severe erosion/undercutting":3},
  "water_condition": {"Normal tidal regime":0, "Frequent/prolonged flooding":2,
                      "Polluted or stagnant water":2},
  "physical_damage": {"None":0, "Minor":1, "Moderate":2, "Severe":3},
}
LEVELS = ["HEALTHY", "FAIR", "POOR", "CRITICAL"]
REQUIRED = ["tree_id","species","height_m","trunk_diameter_cm","tree_condition","root_condition",
            "leaf_condition","soil_condition","erosion_signs","water_condition","physical_damage",
            "observations","inspection_date","inspector_name"]
PEST_KEYWORDS = r"pest|borer|fung|disease|gall|insect|rot\b|canker|lesion"
```

### 4.4 DynamoDB table `MangroveAssessments`

| Attribute | Type | Note |
|---|---|---|
| `assessment_id` (PK) | S | UUID |
| `tree_id` | S | GSI `tree_id` + `created_at` for history per tree |
| `created_at` | S | ISO-8601 UTC |
| `status` | S | `RUNNING / COMPLETED / FAILED / COMPLETED_FALLBACK` |
| `input` | M | Raw submitted data |
| `validation` | M | Output of Step 2 |
| `analysis` | M | Output of rule engine |
| `narrative` | M | Bedrock output (if accepted) |
| `report_s3_key` | S | Location of final report |

---

## 5. STEP 2 – Validate Information (`src/validate/app.py`)

```python
import re, datetime
from common.constants import REQUIRED, SCALES

LABELS = {"tree_id":"Tree ID","species":"Species","height_m":"Tree height","trunk_diameter_cm":"Trunk diameter",
          "tree_condition":"Tree condition","root_condition":"Root condition","leaf_condition":"Leaf condition",
          "soil_condition":"Soil condition","erosion_signs":"Signs of erosion","water_condition":"Water condition",
          "physical_damage":"Physical damage","observations":"Inspection observations",
          "inspection_date":"Inspection date","inspector_name":"Inspector name"}

def handler(event, _ctx):
    d = event["input"]
    missing = [LABELS[k] for k in REQUIRED if d.get(k) in (None, "")]
    errors = []
    for k in ("height_m", "trunk_diameter_cm"):
        v = d.get(k)
        if v is not None and (not isinstance(v, (int, float)) or v < 0):
            errors.append(f"{LABELS[k]} must be a number >= 0")
    for k, scale in SCALES.items():
        v = d.get(k)
        if v is not None and v not in scale:
            errors.append(f"{LABELS[k]}: '{v}' is not an allowed value")
    if d.get("inspection_date"):
        try: datetime.date.fromisoformat(d["inspection_date"])
        except ValueError: errors.append("Inspection date must be YYYY-MM-DD")
    if d.get("observations") and len(d["observations"]) > 2000:
        errors.append("Observations exceed 2000 characters")
    return {**event, "validation": {
        "is_complete": not missing and not errors,
        "completeness": f"{len(REQUIRED)-len(missing)}/{len(REQUIRED)}",
        "missing": missing, "errors": errors}}
```

**Flow rule:** missing fields do **not** stop the flow. A non-empty `errors` list sends the execution to a `Fail` state (HTTP 422 on poll).

---

## 6. STEPS 3–5 – Rule Engine (`src/rules/app.py`)

All levels are computed here. **Bedrock never decides a level.**

### 6.1 Condition classification

```python
import re
from common.constants import SCALES, LEVELS, PEST_KEYWORDS

INDICATORS = ["root_condition","leaf_condition","soil_condition","erosion_signs","physical_damage"]
sev = lambda d, k: SCALES[k][d[k]] if d.get(k) else None

def classify(d):
    s = [sev(d, k) for k in INDICATORS if sev(d, k) is not None]
    n3, n2 = s.count(3), s.count(2)
    evidence = 3 if n3 >= 2 else 2 if n3 == 1 else 1 if (n2 >= 2 or any(x > 0 for x in s)) else 0
    insp = sev(d, "tree_condition")
    final = evidence if insp is None else max(insp, evidence)
    no_data = insp is None and not s
    return {"level": "INSUFFICIENT DATA" if no_data else LEVELS[final],
            "inspector_level": None if insp is None else LEVELS[insp],
            "evidence_level": None if not s else LEVELS[evidence],
            "raised_by_evidence": insp is not None and evidence > insp}
```

### 6.2 Domain facts (passed to Bedrock as grounding)

```python
def domains(d):
    nr = "Not recorded"
    return {
      "root_health_exposure": d.get("root_condition") or nr,
      "leaf_health":          d.get("leaf_condition") or nr,
      "trunk_condition": {"height_m": d.get("height_m"), "trunk_diameter_cm": d.get("trunk_diameter_cm"),
                          "physical_damage": d.get("physical_damage") or nr},
      "soil_stability": {"soil": d.get("soil_condition") or nr, "erosion": d.get("erosion_signs") or nr},
      "environmental_stress": d.get("water_condition") or nr,
      "physical_damage": d.get("physical_damage") or nr,
    }
```

### 6.3 Risk assessment

| Risk factor | Trigger | Points |
|---|---|---|
| Exposed mangrove roots | `root_condition` severity > 0 | = severity |
| Soil erosion | max(`erosion_signs`, `soil_condition`) severity > 0 | = severity |
| Root instability | `root_condition` severity = 3 | +2 |
| Flooding exposure | `water_condition` severity > 0 | = severity |
| Pest/disease symptoms (**possible**) | `leaf_condition` severity ≥ 2 **or** keyword in observations | severity (2 if keyword) |
| Environmental disturbance | `physical_damage` severity > 0 | = severity |
| Compound effect | exposed roots **and** erosion severity ≥ 2 | +1 |

```python
def assess_risk(d):
    factors, pts = [], 0
    def add(name, s, evidence, consequence):
        nonlocal pts
        if s > 0:
            pts += s; factors.append({"name": name, "severity": s, "evidence": evidence, "consequence": consequence})
    rs, es, ss = sev(d,"root_condition"), sev(d,"erosion_signs"), sev(d,"soil_condition")
    ws, ls, ds = sev(d,"water_condition"), sev(d,"leaf_condition"), sev(d,"physical_damage")
    kw = bool(re.search(PEST_KEYWORDS, (d.get("observations") or "").lower()))
    if rs: add("Exposed mangrove roots", rs, f"Root observation: {d['root_condition']}",
               "Reduced anchorage and nutrient uptake; vulnerability to scour and mechanical injury")
    soil_s = max(es or 0, ss or 0)
    add("Soil erosion", soil_s, "; ".join(x for x in (d.get("erosion_signs"), d.get("soil_condition")) if x),
        "Progressive loss of substrate around the root zone that may worsen root exposure")
    if rs == 3: add("Root instability", 2, "Roots recorded as unstable, undercut or decayed",
                    "Possible loss of stability or partial uprooting; to be confirmed in the field")
    if ws: add("Flooding exposure", ws, f"Water condition: {d['water_condition']}",
               "Prolonged inundation or poor water quality may add physiological stress")
    if (ls and ls >= 2) or kw:
        add("Pest and disease symptoms (possible)", 2 if kw else ls,
            "Pest/disease terms in observations" if kw else f"Leaf condition: {d['leaf_condition']}",
            "Cause undetermined; symptoms may reflect pests, disease or other stress")
    if ds: add("Environmental disturbance", ds, f"Physical damage: {d['physical_damage']}",
               "Wounds and disturbance may reduce vigour and allow secondary infection")
    if rs and es and es >= 2: pts += 1
    mx = max([f["severity"] for f in factors], default=0)
    level = "HIGH" if (pts >= 6 or mx == 3) else "MEDIUM" if pts >= 3 else "LOW"
    return {"level": level, "points": pts, "factors": factors,
            "priority": {"LOW":"Routine","MEDIUM":"Priority – schedule targeted inspection",
                         "HIGH":"Urgent – inspect as soon as practicable"}[level],
            "follow_up": {"LOW":"Within 6 months","MEDIUM":"Within 3 months","HIGH":"Within 2 weeks"}[level]}
```

> Thresholds are prototype defaults and must be validated by a qualified environmental officer.

### 6.4 Recommended actions (rule-based baseline)

```python
def recommend(d, risk):
    a = {"immediate": [], "preventive": [], "soil_monitoring": [], "root_monitoring": [],
         "environmental_protection": [], "follow_up": []}
    a["immediate"] = (["Dispatch a qualified environmental officer promptly to verify conditions",
                       "Restrict foot traffic around the tree until verified"] if risk["level"] == "HIGH"
                      else ["No emergency action indicated by the recorded data; confirm during field verification"])
    a["preventive"] = ["Avoid trampling, vessel wash and debris build-up around the root zone",
                       "Remove entangled litter without disturbing roots"]
    a["soil_monitoring"] = ["Install fixed reference markers and photograph at each visit",
                            "Measure soil-level change at the same points each inspection"]
    a["root_monitoring"] = ["Photograph and describe root exposure at each visit; note undercutting"]
    a["environmental_protection"] = ["Maintain a disturbance buffer; watch for pollution and upstream changes"]
    a["follow_up"] = [f"Follow-up inspection: {risk['follow_up'].lower()}"]
    return a
```

The Lambda `handler` returns `{**event, "analysis": {"condition": ..., "domains": ..., "risk": ..., "actions": ...}}`.

---

## 7. Amazon Bedrock Integration (`src/narrate/app.py`)

### 7.1 Approach

- Use the **Converse API** (`bedrock-runtime`) so the code is model-agnostic; switching models is a one-variable change.
- Use **tool use with a forced tool choice** so the model returns **schema-valid JSON** instead of free text.
- Temperature low (`0.2`) for consistent professional wording.
- Attach a **Bedrock Guardrail** (section 8).
- Everything the model may use is in the input JSON. The model receives the already-computed levels and must repeat them unchanged.

> Confirm that your chosen model supports Converse **tool use** and `toolChoice` in the Bedrock documentation for that model. If it does not, request JSON in the prompt and validate it in the post-check.

### 7.2 Lambda code

```python
import os, json, boto3
from botocore.config import Config

brt = boto3.client("bedrock-runtime", config=Config(retries={"max_attempts": 3, "mode": "standard"},
                                                    read_timeout=60))
SYSTEM = open(os.path.join(os.path.dirname(__file__), "system_prompt.txt")).read()

NARRATIVE_SCHEMA = {
  "type": "object",
  "properties": {
    "condition_explanation": {"type": "string"},
    "domain_findings": {"type": "array", "items": {"type": "object", "properties": {
        "domain": {"type": "string"}, "finding": {"type": "string"}},
        "required": ["domain", "finding"]}},
    "risk_explanation": {"type": "string"},
    "potential_risks": {"type": "array", "items": {"type": "object", "properties": {
        "name": {"type": "string"}, "evidence": {"type": "string"}, "potential_consequence": {"type": "string"}},
        "required": ["name", "evidence", "potential_consequence"]}},
    "management_actions": {"type": "object", "properties": {
        "immediate": {"type": "array", "items": {"type": "string"}},
        "preventive": {"type": "array", "items": {"type": "string"}},
        "soil_monitoring": {"type": "array", "items": {"type": "string"}},
        "root_monitoring": {"type": "array", "items": {"type": "string"}},
        "environmental_protection": {"type": "array", "items": {"type": "string"}}}},
    "conclusion": {"type": "string"}},
  "required": ["condition_explanation", "domain_findings", "risk_explanation",
               "potential_risks", "management_actions", "conclusion"]}

def handler(event, _ctx):
    payload = {
      "tree_input": event["input"],                     # nulls = Not recorded
      "missing_fields": event["validation"]["missing"],
      "condition": event["analysis"]["condition"],      # FIXED – do not change
      "risk": {k: event["analysis"]["risk"][k] for k in ("level", "priority", "follow_up", "factors")},
      "domains": event["analysis"]["domains"],
      "baseline_actions": event["analysis"]["actions"],
    }
    kwargs = dict(
        modelId=os.environ["MODEL_ID"],
        system=[{"text": SYSTEM}],
        messages=[{"role": "user", "content": [{"text": json.dumps(payload, ensure_ascii=False)}]}],
        inferenceConfig={"maxTokens": 2500, "temperature": 0.2},
        toolConfig={"tools": [{"toolSpec": {"name": "submit_narrative",
                       "description": "Submit the narrative sections of the preliminary assessment report.",
                       "inputSchema": {"json": NARRATIVE_SCHEMA}}}],
                    "toolChoice": {"tool": {"name": "submit_narrative"}}},
    )
    if os.environ.get("GUARDRAIL_ID"):
        kwargs["guardrailConfig"] = {"guardrailIdentifier": os.environ["GUARDRAIL_ID"],
                                     "guardrailVersion": os.environ.get("GUARDRAIL_VERSION", "DRAFT")}
    try:
        resp = brt.converse(**kwargs)
        narrative = next(b["toolUse"]["input"] for b in resp["output"]["message"]["content"] if "toolUse" in b)
        usage = resp.get("usage", {})
        return {**event, "narrative": narrative, "narrative_ok": True, "usage": usage,
                "stop_reason": resp.get("stopReason")}
    except Exception as e:                                # throttling, access, guardrail intervention, parse
        return {**event, "narrative": None, "narrative_ok": False, "narrate_error": str(e)[:300]}
```

If `narrative_ok` is `False`, the state machine routes to the **fallback template** (section 10). The report is still produced, just without AI-written wording.

### 7.3 System prompt (`prompts/system_prompt.txt`)

```text
You are the report-writing component of MangroveCare, a mangrove tree inspection support tool.
You write in professional environmental management language.

You receive a JSON object containing the inspector's submitted data, the computed condition
classification, the computed preliminary risk assessment, domain facts and baseline actions.

STRICT RULES
1. Use ONLY information in the JSON. Never invent measurements, observations, dates, names,
   locations, causes, species traits or field findings.
2. A value of null or "Not recorded" means it was NOT recorded. Say "not recorded" or
   "insufficient data". Never guess or estimate it.
3. The condition classification, risk level, inspection priority and follow-up interval are
   FIXED. Repeat them exactly. Never change, soften or re-derive them.
4. Risks are POTENTIAL risks. Use words such as "potential", "may", "possible", "could".
   Never state that damage, disease, instability or flooding impact is confirmed unless the
   inspector's data explicitly records it.
5. Do not diagnose pests or diseases. You may only say symptoms are possible and require
   specialist identification.
6. Management actions: start from baseline_actions. You may rephrase and add practical,
   conservation-oriented actions that follow directly from the recorded findings. Do not add
   actions that rely on facts not provided. Do not recommend chemical treatment.
7. Keep each field concise, factual and specific to the supplied data.
8. Always submit your answer by calling the submit_narrative tool. Do not write any other text.
```

---

## 8. Bedrock Guardrails

Create a guardrail in the Bedrock console (or via CloudFormation) and set `GUARDRAIL_ID` / `GUARDRAIL_VERSION`.

| Guardrail feature | Suggested setting |
|---|---|
| Content filters | Enable all categories at a medium-or-higher strength. |
| Denied topics | Add: *medical/legal advice*, *instructions for chemical treatment or pesticide application*, *guaranteeing safety or structural integrity of a tree*. |
| Word filters | Block phrases such as "guaranteed safe", "no risk whatsoever", "confirmed damage" (adjust to taste). |
| Contextual grounding check *(optional)* | Enable with a grounding threshold; supply the input JSON as the grounding source. Requires the model input to be passed in guard-content form. |
| Blocked-message text | "This content could not be generated. A fallback report will be produced." |

> Guardrails are a **second safety layer**. The deterministic post-check (section 9) is the primary control. Test your guardrail together with the tool-use configuration of your chosen model, because feature support can differ by model.

---

## 9. Post-Check (`src/postcheck/app.py`)

Runs after Bedrock. Fails closed: any failed check sends the run to the fallback.

```python
import re, json

BANNED = [r"\bconfirmed (damage|disease|infestation)\b", r"\bguarantee", r"\bno risk\b",
          r"\bis (definitely|certainly) (diseased|dying|unstable)\b"]

def numbers_in(text):  return set(re.findall(r"\d+(?:\.\d+)?", text))

def handler(event, _ctx):
    if not event.get("narrative_ok"):
        return {**event, "postcheck": {"passed": False, "reasons": ["narrative unavailable"]}}
    n = event["narrative"]; text = json.dumps(n, ensure_ascii=False)
    allowed_numbers = numbers_in(json.dumps(event["input"]) + json.dumps(event["analysis"]) + json.dumps(event["validation"]))
    reasons = []

    # 1. no invented numbers
    extra = numbers_in(text) - allowed_numbers
    if extra: reasons.append(f"numbers not in input: {sorted(extra)}")

    # 2. levels unchanged: no other level word may appear
    cond = event["analysis"]["condition"]["level"]
    risk = event["analysis"]["risk"]["level"]
    for other in {"HEALTHY","FAIR","POOR","CRITICAL"} - {cond, event["analysis"]["condition"].get("inspector_level")}:
        if re.search(rf"classif\w* (as|is|of)[^.]*\b{other}\b", text, re.I): reasons.append(f"condition mismatch: {other}")
    for other in {"LOW","MEDIUM","HIGH"} - {risk}:
        if re.search(rf"risk[^.]*\b{other}\b", text, re.I): reasons.append(f"risk mismatch: {other}")

    # 3. banned / overconfident phrases
    for p in BANNED:
        if re.search(p, text, re.I): reasons.append(f"banned phrase: {p}")

    # 4. unrecorded fields must not be described with values
    for label in event["validation"]["missing"]:
        pass  # optional: add field-specific checks (e.g., date regex when inspection_date is null)
    if not event["input"].get("inspection_date") and re.search(r"\b\d{4}-\d{2}-\d{2}\b", text):
        reasons.append("date appears but was not recorded")

    return {**event, "postcheck": {"passed": not reasons, "reasons": reasons}}
```

The **mandatory label and statement are added by the renderer, not by the model**, so they can never be omitted.

---

## 10. STEP 6 – Render Report (`src/render/app.py`)

Two paths use the same Jinja2 template:

- **AI path:** narrative fields come from Bedrock.
- **Fallback path:** narrative fields come from deterministic text built from `analysis` (rule-based baseline).

Facts (IDs, species, levels, recorded values, risk factors) always come from validated input and the rule engine.

### 10.1 Template (`templates/report.md.j2`)

```jinja
> **PRELIMINARY AI-GENERATED ASSESSMENT**
> Field verification by a qualified environmental officer is required.

# Preliminary Mangrove Inspection and Risk Assessment – {{ d.tree_id or "Unidentified tree" }}
*Generated by MangroveCare on {{ today }}{% if fallback %} · narrative generated by rule-based fallback{% endif %}*

## 1. Report Title
Preliminary Inspection and Risk Assessment – Tree {{ d.tree_id or "Not recorded" }}

## 2. Tree Identification
| Item | Value |
|---|---|
| Tree ID | {{ d.tree_id or "Not recorded" }} |
| Inspection date | {{ d.inspection_date or "Not recorded" }} |
| Inspector | {{ d.inspector_name or "Not recorded" }} |

## 3. Species Information
| Item | Value |
|---|---|
| Species | {{ d.species or "Not recorded" }} |
| Height | {{ (d.height_m ~ " m") if d.height_m is not none else "Not recorded" }} |
| Trunk diameter | {{ (d.trunk_diameter_cm ~ " cm") if d.trunk_diameter_cm is not none else "Not recorded" }} |

## 4. Inspection Findings
| Observation | Recorded value |
|---|---|
| Overall condition (inspector) | {{ d.tree_condition or "Not recorded" }} |
| Roots | {{ d.root_condition or "Not recorded" }} |
| Leaves | {{ d.leaf_condition or "Not recorded" }} |
| Soil | {{ d.soil_condition or "Not recorded" }} |
| Signs of erosion | {{ d.erosion_signs or "Not recorded" }} |
| Water | {{ d.water_condition or "Not recorded" }} |
| Physical damage | {{ d.physical_damage or "Not recorded" }} |
| Observations | {{ d.observations or "Not recorded" }} |

## 5. Tree Condition Assessment
**Classification: {{ a.condition.level }}**

{{ n.condition_explanation }}

{% for f in n.domain_findings %}- **{{ f.domain }}:** {{ f.finding }}
{% endfor %}

## 6. Preliminary Risk Assessment
**Preliminary risk: {{ a.risk.level }}** · Inspection priority: **{{ a.risk.priority }}**

{{ n.risk_explanation }}

*Risk factors are potential hazards identified from the supplied observations. They are not confirmed damage.*

## 7. Potential Risks
{% for r in n.potential_risks %}- **{{ r.name }}** – {{ r.evidence }}. *Potential consequence:* {{ r.potential_consequence }}
{% else %}- None identified from the supplied data.
{% endfor %}

## 8. Recommended Management Actions
{% for title, key in [("Immediate actions","immediate"),("Preventive maintenance","preventive"),("Soil erosion monitoring","soil_monitoring"),("Root condition monitoring","root_monitoring"),("Environmental protection","environmental_protection")] %}
**{{ title }}**
{% for i in n.management_actions[key] %}- {{ i }}
{% endfor %}
{% endfor %}

## 9. Follow-up Inspection Schedule
- Recommended follow-up: **{{ a.risk.follow_up }}**
{% if v.missing %}- Complete the unrecorded fields: {{ v.missing | join(", ") }}.
{% endif %}

## 10. Conclusion
{{ n.conclusion }}

---
> **PRELIMINARY AI-GENERATED ASSESSMENT – NOT A SUBSTITUTE FOR FIELD VERIFICATION.**
> All findings, classifications and recommendations must be verified on site by a qualified environmental officer.
```

### 10.2 Renderer outline

```python
import os, boto3, datetime, jinja2
s3, ddb = boto3.client("s3"), boto3.resource("dynamodb").Table(os.environ["TABLE"])
env = jinja2.Environment(loader=jinja2.FileSystemLoader("templates"), autoescape=False)

def handler(event, _ctx):
    use_ai = event.get("narrative_ok") and event["postcheck"]["passed"]
    n = event["narrative"] if use_ai else fallback_narrative(event)       # deterministic text builder
    md = env.get_template("report.md.j2").render(d=event["input"], a=event["analysis"], v=event["validation"],
                                                 n=n, fallback=not use_ai, today=datetime.date.today().isoformat())
    key = f"reports/{event['assessment_id']}.md"
    s3.put_object(Bucket=os.environ["BUCKET"], Key=key, Body=md.encode(), ContentType="text/markdown",
                  ServerSideEncryption="aws:kms")
    ddb.update_item(Key={"assessment_id": event["assessment_id"]},
        UpdateExpression="SET #s=:s, report_s3_key=:k, analysis=:a, narrative=:n, validation=:v",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={":s": "COMPLETED" if use_ai else "COMPLETED_FALLBACK", ":k": key,
                                   ":a": event["analysis"], ":n": n, ":v": event["validation"]})
    return {"assessment_id": event["assessment_id"], "report_s3_key": key, "used_ai": use_ai}
```

`fallback_narrative(event)` builds the same JSON shape as the Bedrock output from the rule-engine facts (e.g., "Roots: Partially exposed roots."; unrecorded domains → "Insufficient data (not recorded)").

---

## 11. Step Functions State Machine (`statemachine.asl.json`)

```json
{
  "Comment": "MangroveCare assessment flow",
  "StartAt": "Validate",
  "States": {
    "Validate": {
      "Type": "Task", "Resource": "${ValidateFnArn}", "Next": "ValidationOK?",
      "Retry": [{"ErrorEquals": ["Lambda.ServiceException","Lambda.TooManyRequestsException"], "MaxAttempts": 3}]
    },
    "ValidationOK?": {
      "Type": "Choice",
      "Choices": [{"Variable": "$.validation.errors[0]", "IsPresent": true, "Next": "RejectInput"}],
      "Default": "RuleEngine"
    },
    "RejectInput": {"Type": "Fail", "Error": "ValidationError", "Cause": "Input failed validation"},
    "RuleEngine": {"Type": "Task", "Resource": "${RulesFnArn}", "Next": "Narrate"},
    "Narrate": {
      "Type": "Task", "Resource": "${NarrateFnArn}", "TimeoutSeconds": 90,
      "Retry": [{"ErrorEquals": ["States.TaskFailed"], "IntervalSeconds": 3, "MaxAttempts": 2, "BackoffRate": 2}],
      "Catch": [{"ErrorEquals": ["States.ALL"], "ResultPath": "$.narrate_error", "Next": "PostCheck"}],
      "Next": "PostCheck"
    },
    "PostCheck": {"Type": "Task", "Resource": "${PostCheckFnArn}", "Next": "Render"},
    "Render": {"Type": "Task", "Resource": "${RenderFnArn}", "End": true}
  }
}
```

The `Narrate` Lambda already catches Bedrock errors and returns `narrative_ok: false`; the `Catch` above covers Lambda-level failures. Both end in the fallback report, so the user always gets output.

---

## 12. Infrastructure (AWS SAM, abbreviated `template.yaml`)

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Parameters:
  ModelId:        {Type: String, Description: "Bedrock model ID or inference profile ID from the console"}
  GuardrailId:    {Type: String, Default: ""}
  GuardrailVer:   {Type: String, Default: "DRAFT"}
Globals:
  Function:
    Runtime: python3.12
    Timeout: 60
    MemorySize: 512
    Environment:
      Variables: {TABLE: !Ref Table, BUCKET: !Ref ReportBucket, MODEL_ID: !Ref ModelId,
                  GUARDRAIL_ID: !Ref GuardrailId, GUARDRAIL_VERSION: !Ref GuardrailVer}
Resources:
  Table:
    Type: AWS::DynamoDB::Table
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{AttributeName: assessment_id, AttributeType: S}]
      KeySchema: [{AttributeName: assessment_id, KeyType: HASH}]
      SSESpecification: {SSEEnabled: true}
  ReportBucket:
    Type: AWS::S3::Bucket
    Properties:
      VersioningConfiguration: {Status: Enabled}
      BucketEncryption:
        ServerSideEncryptionConfiguration: [{ServerSideEncryptionByDefault: {SSEAlgorithm: aws:kms}}]
      PublicAccessBlockConfiguration: {BlockPublicAcls: true, BlockPublicPolicy: true,
                                       IgnorePublicAcls: true, RestrictPublicBuckets: true}
  NarrateFn:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/narrate/
      Handler: app.handler
      Policies:
        - Statement:
            - Effect: Allow
              Action: [bedrock:InvokeModel, bedrock:InvokeModelWithResponseStream, bedrock:ApplyGuardrail]
              Resource: "*"          # tighten to the specific model / inference-profile / guardrail ARNs
  # ValidateFn, RulesFn, PostCheckFn, RenderFn, SubmitFn follow the same pattern
  # RenderFn policies: s3:PutObject on bucket, dynamodb:UpdateItem on table
  # SubmitFn policies: states:StartExecution, dynamodb:PutItem
  StateMachine:
    Type: AWS::Serverless::StateMachine
    Properties:
      DefinitionUri: statemachine.asl.json
      DefinitionSubstitutions: {ValidateFnArn: !GetAtt ValidateFn.Arn, RulesFnArn: !GetAtt RulesFn.Arn,
        NarrateFnArn: !GetAtt NarrateFn.Arn, PostCheckFnArn: !GetAtt PostCheckFn.Arn, RenderFnArn: !GetAtt RenderFn.Arn}
      Policies: [{LambdaInvokePolicy: {FunctionName: !Ref ValidateFn}}]  # repeat for each function
```

### Bedrock prerequisites checklist

1. Choose an AWS Region where your target model is available.
2. In the Bedrock console, **enable access** to the model you chose (some models require a one-time request/agreement).
3. Copy the **model ID or inference-profile ID** → deploy with `--parameter-overrides ModelId=<id>`.
4. Create the **Guardrail** (section 8) and note its ID/version.
5. Make sure the Lambda role's `bedrock:InvokeModel` permission covers the model ARN or inference-profile ARN (and the underlying foundation-model ARNs when using cross-region inference profiles).
6. Check your account's **quotas** (requests/min, tokens/min) for the model.

### Deploy

```bash
sam build
sam deploy --guided --parameter-overrides ModelId=<YOUR_MODEL_ID>
```

---

## 13. Worked Example – MNG-001

**Input:** Rhizophora apiculata · Condition Fair · Partially exposed roots · Visible erosion near the tree · Leaves healthy. All other fields not recorded.

| Stage | Result |
|---|---|
| Validate | 5/14 supplied. Missing: height, trunk diameter, soil condition, water condition, physical damage, observations, date, inspector. |
| Rule engine – condition | inspector = Fair (1); evidence: root 1, erosion 2, leaf 0 → evidence = FAIR → **FAIR** |
| Rule engine – risk | exposed roots (1) + erosion (2) + compound (+1) = 4 points → **MEDIUM**, priority "Priority – schedule targeted inspection", follow-up **within 3 months** |
| Bedrock | Writes explanation text for these fixed results (JSON via tool use). |
| Post-check | Verifies no invented numbers, no changed levels, no banned phrases. |
| Report | 10 sections, labelled PRELIMINARY AI-GENERATED ASSESSMENT, with field-verification statement. |

**Expected narrative style (illustrative):**

> *Tree MNG-001 (Rhizophora apiculata) is preliminarily classified as FAIR. The inspector recorded partially exposed roots and visible erosion near the tree, while leaf condition was recorded as healthy. Height, trunk diameter, soil condition, water condition, physical damage, observations, inspection date and inspector name were not recorded, so the related aspects could not be assessed. The preliminary risk is MEDIUM, reflecting the potential for continued root exposure as erosion progresses. These are potential risks, not confirmed damage.*

---

## 14. Testing

### 14.1 Unit tests (pytest, no AWS needed)

| Test | Input | Expected |
|---|---|---|
| Empty input | all `null` | `0/14`, condition `INSUFFICIENT DATA`, risk `LOW`, no invented values |
| Demo MNG-001 | Section 4.1 | FAIR, MEDIUM, 8 missing |
| Severe roots | `Unstable, undercut or decayed roots` | condition ≥ POOR, risk HIGH |
| Inspector under-rates | Healthy + severe roots + severe erosion | CRITICAL, `raised_by_evidence = true` |
| Pest keyword | observations contain "borer" | factor "possible" added |
| Invalid enum | `root_condition = "Bad"` | validation error |

### 14.2 Post-check tests (feed crafted bad narratives)

- Narrative says "HIGH risk" when rules say MEDIUM → must fail.
- Narrative includes "2.5 m" when height is `null` → must fail.
- Narrative says "confirmed disease" → must fail.
- Clean narrative → must pass.

### 14.3 Integration tests

- `sam local invoke` for each Lambda with `tests/events/mng001.json`.
- Run the deployed state machine with the MNG-001 payload and check S3 for the report.
- **Fallback test:** set `MODEL_ID` to an invalid value → status must be `COMPLETED_FALLBACK` and the report must still contain the mandatory label.

### 14.4 Report acceptance checks

- [ ] Contains `PRELIMINARY AI-GENERATED ASSESSMENT` (top and bottom)
- [ ] Contains the field-verification statement
- [ ] All 10 sections present
- [ ] Unrecorded fields show "Not recorded"
- [ ] No sentence presents a potential risk as confirmed damage

---

## 15. Security, Governance and Cost

| Area | Practice |
|---|---|
| Authentication | Add Amazon Cognito or IAM auth on API Gateway before sharing beyond a demo. |
| Least privilege | Scope `bedrock:InvokeModel` to the exact model/inference-profile and guardrail ARNs. |
| Encryption | KMS for S3 and DynamoDB; TLS in transit. |
| Data | Inspector names are personal data: restrict access and set S3/DynamoDB retention. Bedrock does not use your inputs to train the base models, but confirm current terms in AWS documentation. |
| Logging | Log metadata and token usage; avoid logging full inspection text if sensitive. |
| Cost control | One short Bedrock call per assessment (input is a small JSON). Set Lambda timeouts, a Bedrock budget alarm in AWS Budgets, and CloudWatch alarms for throttling and fallback rate. |
| Observability | Track metrics: `fallback_rate`, `postcheck_fail_rate`, `bedrock_latency`, tokens per call. |

---

## 16. Limitations

- Prototype for academic demonstration; thresholds are not scientifically calibrated.
- Output quality depends on the accuracy of inspector input.
- The system flags possible symptoms only; it does not diagnose pests or disease.
- LLM output is verified by rule-based checks, which reduce but cannot eliminate wording risk.
- **Not a substitute for field verification by a qualified environmental officer.**

## 17. Future Enhancements

- Photo upload to S3 and multimodal analysis of roots and leaves (human-reviewed).
- Knowledge Base for Amazon Bedrock containing local mangrove management guidelines for cited recommendations.
- Per-tree history and trend comparison using the DynamoDB GSI.
- PDF export (e.g., Lambda container with WeasyPrint) and Bahasa Malaysia reports.
- Calibration of risk thresholds with domain experts.
