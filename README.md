# BakauRadar – AI Mangrove Inspection and Preliminary Risk Assessment

**An academic prototype for automated mangrove tree inspection using Amazon Bedrock.**

> **Status:** Locally testable prototype. See [Deployment](#deployment) and [Cost](#cost) for pre-deployment checklist.

---

## Purpose

BakauRadar automates the intake, analysis, and preliminary risk assessment of mangrove trees using **only data supplied by an environmental inspector**. It enforces strict safety rules:

- **No fabrication:** Unrecorded fields remain "Not recorded" in reports.
- **Deterministic levels:** Condition (HEALTHY, FAIR, POOR, CRITICAL) and risk (LOW, MEDIUM, HIGH) are computed by rule engines, not the LLM.
- **Potential, not confirmed:** All risks are described as "potential" and require field verification.
- **Human in the loop:** Every report carries a mandatory label and statement that field verification is required.

---

## Features

| Component | Purpose | Technology |
|---|---|---|
| **Validation** | Enforce required fields and enum/format/range checks | Python rule engine |
| **Rule engine** | Classify condition and assess risk deterministically | Hardcoded thresholds, audit-ready |
| **Bedrock integration** | Generate professional narrative with schema-constrained tool use | AWS Bedrock Converse API, low-cost Nova Lite model |
| **Post-check** | Verify no fabrication, banned phrases, or level changes | Regex patterns + number detection |
| **Fallback render** | Generate report even if Bedrock unavailable | Rule-based deterministic text |
| **Markdown output** | Professional, accessible, version-control-friendly | Jinja2 templates |

---

## Architecture

```
Input (JSON)
  ↓
[1] Validate     → Check fields, enums, formats
  ↓
[2] Rule Engine  → Classify condition, assess risk
  ↓
[3] Narrate      → Call Bedrock Converse API (optional; Bedrock unavailable → fallback)
  ↓
[4] Post-check   → Verify no fabrication or level changes
  ↓
[5] Render       → Generate Markdown report (AI or fallback)
  ↓
Report (Markdown)
```

For deployment, these steps run in AWS Step Functions. For development/testing, they run locally in Python.

---

## Quick Start

### Prerequisites

- Python 3.12+
- pytest (for tests)
- AWS account with Bedrock access (for deployment only; local tests do not need AWS)

### Local Testing

1. **Install dependencies:**
   ```bash
   pip install pytest
   ```

2. **Run all tests:**
   ```bash
   pytest tests/ -v
   ```

3. **Example: Run the MNG-001 scenario**
   ```bash
   pytest tests/test_integration.py::test_pipeline_mng001 -v
   ```

### Local Pipeline Execution (without Bedrock)

```python
import sys
sys.path.insert(0, "src")

from validate.app import handler as validate_handler
from rules.app import handler as rules_handler
from render.app import handler as render_handler

# Input
input_data = {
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

event = {"input": input_data}

# Step 1: Validate
event = validate_handler(event, None)
print(f"Validation: {event['validation']['completeness']}")

# Step 2: Rule engine
event = rules_handler(event, None)
print(f"Condition: {event['analysis']['condition']['level']}")
print(f"Risk: {event['analysis']['risk']['level']}")

# Step 5: Render (fallback, since no Bedrock)
event["narrative_ok"] = False
event["postcheck"] = {"passed": False}
result = render_handler(event, None)
print("\n" + result["report_markdown"])
```

---

## Input Schema

POST body or Step Functions input:

```json
{
  "input": {
    "tree_id": "string or null",
    "species": "string or null",
    "height_m": "number >= 0 or null",
    "trunk_diameter_cm": "number >= 0 or null",
    "tree_condition": "Healthy | Fair | Poor | Critical | null",
    "root_condition": "Healthy, no exposure | Partially exposed roots | Extensively exposed roots | Unstable, undercut or decayed roots | null",
    "leaf_condition": "Healthy | Minor discolouration | Significant yellowing/dieback | Severe defoliation | null",
    "soil_condition": "Firm, stable | Soft or waterlogged | Loose or eroded | Collapsing/slumping | null",
    "erosion_signs": "None observed | Minor signs | Visible erosion near the tree | Severe erosion/undercutting | null",
    "water_condition": "Normal tidal regime | Frequent/prolonged flooding | Polluted or stagnant water | null",
    "physical_damage": "None | Minor | Moderate | Severe | null",
    "observations": "text <= 2000 chars or null",
    "inspection_date": "YYYY-MM-DD or null",
    "inspector_name": "string or null"
  }
}
```

**All fields may be `null`.** Missing data does not fail validation; it only affects condition/risk classification and renders as "Not recorded" in the report.

---

## Output: Markdown Report

The report includes 10 sections:

1. **Title**
2. **Tree Identification** (ID, date, inspector)
3. **Species** (name, height, diameter)
4. **Inspection Findings** (table of recorded observations)
5. **Tree Condition Assessment** (level + AI explanation + domain findings)
6. **Preliminary Risk Assessment** (level + AI explanation)
7. **Potential Risks** (AI-listed factors with evidence and consequences)
8. **Recommended Management Actions** (AI-informed + baseline)
9. **Follow-up Schedule** (interval based on risk level)
10. **Conclusion** + mandatory verification statement

**Mandatory labels appear at top and bottom:**
> **PRELIMINARY AI-GENERATED ASSESSMENT**
> Field verification by a qualified environmental officer is required.

---

## Rule Engine: Condition Classification

Condition is computed from inspector input and physical evidence:

| Level | Trigger |
|---|---|
| **HEALTHY** | No indicators of concern. |
| **FAIR** | 1–2 moderate indicators, or 1 critical indicator not raising to POOR. |
| **POOR** | 1 critical indicator OR ≥2 moderate indicators + evidence. |
| **CRITICAL** | ≥2 critical indicators, or combination raising severity. |
| **INSUFFICIENT DATA** | No data recorded. |

**Evidence beats inspector downgrade:** If inspector says Healthy but roots are Unstable and erosion is Severe, the condition is raised to POOR.

---

## Rule Engine: Risk Assessment

| Factor | Points | Trigger |
|---|---|---|
| Exposed roots | +severity (0–3) | root_condition severity > 0 |
| Soil erosion | +max(erosion_signs, soil_condition) severity | Either > 0 |
| Root instability | +2 | root_condition = Unstable (severity 3) |
| Flooding | +severity | water_condition > 0 |
| Pest/disease (possible) | +2 or +severity | Keyword in observations OR leaf damage ≥ 2 |
| Physical damage | +severity | physical_damage > 0 |
| Compound | +1 | Exposed roots AND erosion ≥ 2 |

**Risk levels:**
- **HIGH**: points ≥ 6 OR any factor severity = 3
- **MEDIUM**: 3 ≤ points < 6
- **LOW**: points < 3

**Follow-up intervals:**
- HIGH: Within 2 weeks
- MEDIUM: Within 3 months
- LOW: Within 6 months

---

## Bedrock Integration

### Model Selection

BakauRadar is **model-agnostic** via the Converse API. Set `MODEL_ID` to:

- **Primary (cost):** `amazon.nova-lite-v1:0` (~$0.00075 per 1K input tokens, ~$0.003 per 1K output tokens)
- **Alternative (quality):** `anthropic.claude-3-5-haiku-20241022-v1:0` (~$0.00080 per 1K input tokens)

**Costs for a typical 500-token assessment:**
- Nova Lite: ~$0.0015 per call
- Claude Haiku: ~$0.0004 per call
- 1000 assessments/month ≈ $1.50–$0.40

### Setup (Deployment Only)

1. In the AWS Bedrock console, go to **Model access** and enable your chosen model.
2. Copy the **model ID** (e.g., `amazon.nova-lite-v1:0`).
3. Set the `MODEL_ID` environment variable when deploying (see [Deployment](#deployment)).

### Configuration

| Variable | Value | Notes |
|---|---|---|
| `MODEL_ID` | From Bedrock console | Required; no default. |
| `AWS_REGION` | `ap-southeast-1` | Default; override as needed. |
| `GUARDRAIL_ID` | (optional) | Leave empty to skip guardrails (post-check suffices). |
| `GUARDRAIL_VERSION` | `DRAFT` | If guardrail enabled. |

---

## Post-Check Safeguards

The post-check verifies the AI output before rendering. It fails (triggering fallback) if:

1. Bedrock was unavailable or errored.
2. Numbers appear in the narrative that are not in the input or rule output.
3. Condition or risk level was changed.
4. Banned phrases detected: "confirmed damage", "confirmed disease", "guarantee", "is definitely diseased".
5. Specific dates/measurements appear but were not recorded.

**All failures fall back to deterministic rendering**, ensuring the user always gets a report.

---

## Testing

### Unit Tests

Each module has unit tests covering happy paths, edge cases, and failure scenarios:

```bash
pytest tests/test_validate.py    # Input validation
pytest tests/test_rules.py       # Condition/risk engine
pytest tests/test_postcheck.py   # Safety checks
pytest tests/test_render.py      # Report generation
pytest tests/test_integration.py # End-to-end pipeline
```

### Test Coverage

- ✅ MNG-001 demo: 6/14 fields → FAIR condition, MEDIUM risk
- ✅ Empty input: INSUFFICIENT DATA, LOW risk
- ✅ Severe roots: CRITICAL condition, HIGH risk
- ✅ Inspector under-rates: Evidence overrides
- ✅ Pest keywords: Added as risk factor
- ✅ Invalid enums: Caught by validation
- ✅ Bad narratives: Rejected by post-check
- ✅ Fallback render: Works when Bedrock unavailable

---

## Deployment

### Prerequisites

- AWS account with Bedrock access in `ap-southeast-1` (or chosen region)
- AWS SAM CLI installed
- Docker (for SAM local invoke/testing)
- An enabled Bedrock model (see [Bedrock Integration](#bedrock-integration))

### Steps

1. **Set up Bedrock access:**
   - Go to AWS Bedrock console → Model access
   - Request/enable your model
   - Copy the model ID

2. **Deploy the stack:**
   ```bash
   cd c:\Users\adryi\Desktop\BakauRadar
   sam build
   sam deploy --guided --parameter-overrides ModelId=<YOUR_MODEL_ID>
   ```

3. **Monitor costs:**
   - Set up AWS Budgets alert (Bedrock typically the main cost)
   - Recommended budget: $10/month for a prototype

4. **Clean up (cost control):**
   ```bash
   aws cloudformation delete-stack --stack-name <stack-name>
   ```

### SAM Template

The `template.yaml` defines:
- **DynamoDB table**: Assessment input, results, metadata
- **S3 bucket**: Generated reports (versioning + KMS encryption)
- **Lambda functions**: One per pipeline step (Python 3.12)
- **Step Functions**: Orchestrates the 5 steps with retries and fallback
- **API Gateway**: HTTP endpoint for submitting inspections
- **IAM roles**: Least-privilege (Bedrock, DynamoDB, S3, CloudWatch)

---

## Cost Optimization

| Tactic | Savings | Trade-off |
|---|---|---|
| Use Nova Lite over Claude Haiku | ~75% cheaper | Slightly lower narrative quality |
| Local testing before deployment | No Bedrock charges during dev | Requires Python environment |
| No Guardrails by default | ~$0 | Post-check is the safeguard |
| maxTokens=1500 | Shorter calls | Narratives kept concise |
| Delete stack after demo | Eliminates ongoing costs | Re-deploy if needed later |
| DynamoDB on-demand | Scales to zero | Slight cost increase if traffic spikes |

**Estimated monthly costs for 1000 assessments:**
- Bedrock (Nova Lite): ~$1.50
- DynamoDB: <$1 (on-demand)
- S3: <$0.50
- Lambda: <$0.10 (12,000 GB-seconds/free tier covers it)
- **Total: ~$3–5/month**

---

## Configuration Files

### Environment Variables

```bash
# Required
MODEL_ID=amazon.nova-lite-v1:0

# Optional (defaults shown)
AWS_REGION=ap-southeast-1
GUARDRAIL_ID=
GUARDRAIL_VERSION=DRAFT
TABLE=MangroveAssessments
BUCKET=bakauradar-reports-<account-id>
```

### Constants (`src/common/constants.py`)

Scales (severity thresholds), field labels, and mandatory labels are defined here. Update if requirements change.

---

## Example: MNG-001 Inspection

**Input:**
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

**Expected Output:**
- Validation: 6/14 fields supplied
- Condition: **FAIR** (inspector + partial root exposure + erosion evidence)
- Risk: **MEDIUM** (1 root + 2 erosion + 1 compound = 4 points)
- Report: 10 sections with mandatory label and fallback narrative (since only 6 fields)

---

## Security & Governance

| Concern | Mitigation |
|---|---|
| Bedrock fabrication | Post-check rejects invented numbers/levels/banned phrases. Fallback if check fails. |
| Data leakage | Input/output logged only to CloudWatch (no external transmission). Inspect logs before sharing. |
| Access | Add Cognito or IAM auth to API Gateway before sharing beyond demo. |
| Encryption | DynamoDB and S3 encrypted with KMS. TLS in transit. |
| Retention | No automatic data deletion; set S3 lifecycle rules if needed. |
| Audit | Track metrics: fallback rate, post-check fail rate, Bedrock latency. |

---

## Limitations

1. **Prototype thresholds:** Condition/risk rules are not scientifically calibrated; they serve as a starting point for expert review.
2. **Inspector input quality:** Garbage in = garbage out. The system is only as accurate as the inspector's observations.
3. **No diagnosis:** The system flags *possible* symptoms but does not diagnose pests or diseases.
4. **LLM limitations:** Bedrock output is verified by rules, reducing (but not eliminating) risk of wording errors.
5. **Not a substitute for field verification:** Reports must always be reviewed on-site by a qualified environmental officer.

---

## Future Enhancements

- Photo upload and multimodal analysis (Bedrock Vision) for root/leaf conditions
- Knowledge Base (Bedrock RAG) for cited mangrove management guidelines
- Per-tree history and trend comparison via DynamoDB GSI
- PDF export and Bahasa Malaysia reports
- Calibration with domain experts (environmental officers)
- Integration with mangrove monitoring dashboards

---

## Repository Structure

```
BakauRadar/
├── README.md                    # This file
├── template.yaml                # AWS SAM infrastructure template
├── statemachine.asl.json        # Step Functions state machine (future)
├── src/
│   ├── common/
│   │   ├── __init__.py
│   │   ├── constants.py         # Scales, labels, keywords
│   │   └── schema.py            # Input/output JSON schemas
│   ├── validate/
│   │   ├── __init__.py
│   │   └── app.py               # Validation Lambda
│   ├── rules/
│   │   ├── __init__.py
│   │   └── app.py               # Condition/risk rule engine
│   ├── postcheck/
│   │   ├── __init__.py
│   │   └── app.py               # Safety verification Lambda
│   ├── render/
│   │   ├── __init__.py
│   │   └── app.py               # Report rendering Lambda
│   └── narrate/
│       ├── __init__.py
│       └── app.py               # Bedrock Converse API Lambda
├── tests/
│   ├── conftest.py              # Pytest configuration
│   ├── test_validate.py         # Validation tests
│   ├── test_rules.py            # Rule engine tests
│   ├── test_postcheck.py        # Post-check tests
│   ├── test_render.py           # Render tests
│   └── test_integration.py      # End-to-end tests
└── examples/
    └── mng001_report.md         # Sample output (future)
```

---

## References

- [AWS Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/api-reference.html)
- [AWS SAM Documentation](https://docs.aws.amazon.com/serverless-application-model/)
- [Amazon Nova Model Cards](https://aws.amazon.com/bedrock/nova/)
- Specification: `docs/SPECIFICATION.md`

---

## Contributing

This is an academic prototype. For production use, enhancements should include:
- Domain expert review of risk thresholds
- Calibration with historical mangrove management data
- Formal accessibility (WCAG) testing
- Localization for target regions

---

## License

Academic prototype for research and demonstration. Contact the author for production licensing.

---

**Maintainer:** [Your name/organization]  
**Last updated:** 2024-01-15  
**Status:** Prototype – Locally testable, deployment-ready after Bedrock setup
