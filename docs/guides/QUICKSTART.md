# BakauRadar – Quick Start (5 minutes)

## For Developers (Local Testing)

### 1. Run Tests (2 min)

```bash
cd c:\Users\adryi\Desktop\BakauRadar
pytest tests/ -v
```

Expected: **36 tests pass** ✅

### 2. Run Demo (1 min)

```bash
python demo.py
```

Output: Markdown report to stdout + file

### 3. Try the MNG-001 Scenario (1 min)

```bash
pytest tests/test_integration.py::test_pipeline_mng001 -v
```

Expected: **1 test pass** (6/14 fields → FAIR condition, MEDIUM risk)

### 4. Modify & Test (1 min)

Edit `demo.py` input data, re-run `python demo.py` to see changes.

---

## For Deployment (AWS)

### Pre-Requisites

- AWS account with Bedrock access
- AWS SAM CLI installed
- Model enabled in Bedrock console

### 1. Enable Bedrock Model (2 min)

1. Go to **AWS Bedrock Console** → **Model access**
2. Enable: `amazon.nova-lite-v1:0` (cheapest) or `anthropic.claude-3-5-haiku-...` (quality)
3. Wait for "Access granted"
4. Copy the model ID

### 2. Deploy (5 min)

```bash
sam build
sam deploy --guided --parameter-overrides ModelId=<YOUR_MODEL_ID>
```

Answer prompts (defaults OK):
- Stack name: `bakauradar`
- Region: `ap-southeast-1`
- Confirm changes: `y`

### 3. Test API (2 min)

```bash
# Submit inspection
curl -X POST https://<api-endpoint>/assessments \
  -H "Content-Type: application/json" \
  -d @tests/events/mng001.json

# Poll result (replace <id>)
curl https://<api-endpoint>/assessments/<id>

# Download report (when status = COMPLETED)
aws s3 cp s3://<bucket-name>/reports/<id>.md .
cat <id>.md
```

### 4. Monitor Costs (1 min)

1. Go to **AWS Budgets**
2. Create budget: $10/month
3. Alert at 80%

---

## Input Format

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

**All fields optional (can be `null`).**

---

## Expected Output

```
> **PRELIMINARY AI-GENERATED ASSESSMENT**
> Field verification by a qualified environmental officer is required.

# Preliminary Mangrove Inspection and Risk Assessment – BakauRadar
*Generated on 2024-01-15*

## 1. Report Title
...

## 2. Tree Identification
| Item | Value |
|---|---|
| Tree ID | MNG-001 |
| Inspection date | Not recorded |
| Inspector | Not recorded |

## 5. Tree Condition Assessment
**Classification: FAIR**

...

## 6. Preliminary Risk Assessment
**Preliminary risk: MEDIUM** · Inspection priority: **Priority – schedule targeted inspection**

...

## 7. Potential Risks
- **Exposed mangrove roots** – Root observation: Partially exposed roots. *Potential consequence:* ...
- **Soil erosion** – Visible erosion near the tree. *Potential consequence:* ...

...
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Tests fail | Ensure Python 3.12+: `python --version` |
| Bedrock "model not found" | Copy exact model ID from console; redeploy with correct ID |
| "COMPLETED_FALLBACK" status | Normal (Bedrock unavailable or post-check failed); report still generated |
| API 500 error | Check CloudWatch logs: `aws logs tail /aws/lambda/narrate` |
| High costs | Switch to Nova Lite (`amazon.nova-lite-v1:0`) |

---

## Files Reference

| File | Purpose |
|---|---|
| `README.md` | Full documentation |
| `DEPLOYMENT.md` | Step-by-step AWS deployment |
| `demo.py` | Local runnable example |
| `src/validate/app.py` | Input validation |
| `src/rules/app.py` | Condition + risk engine |
| `src/postcheck/app.py` | Safety verification |
| `src/render/app.py` | Report generation |
| `src/narrate/app.py` | Bedrock integration |
| `tests/` | 36 tests (all pass) |

---

## Cost Estimate

| Component | Cost/Month (1,000 inspections) |
|---|---|
| Bedrock (Nova Lite) | $1.50 |
| DynamoDB | <$1 |
| S3 | <$0.50 |
| Lambda | <$0.10 (free tier) |
| **Total** | ~$3–5 |

---

## Next Steps

1. **Local:** `pytest tests/ -v` ✅
2. **Local:** `python demo.py` ✅
3. **AWS:** Enable Bedrock model
4. **AWS:** `sam deploy --guided`
5. **AWS:** Test API (see above)
6. **Monitor:** Set AWS Budgets alert

---

**More details:** See README.md, DEPLOYMENT.md, or SUMMARY.md
