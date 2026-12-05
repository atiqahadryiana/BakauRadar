# BakauRadar – Deployment Checklist

This document guides you through deploying BakauRadar to AWS with Amazon Bedrock.

---

## Pre-Deployment Verification

### Local Testing

Before deploying, ensure all tests pass locally:

```bash
cd c:\Users\adryi\Desktop\BakauRadar
pytest tests/ -v
```

Expected: **36 tests pass**

---

## AWS Account Setup

### 1. Enable Bedrock Model Access

1. Go to **AWS Bedrock Console** → **Model access** (in your chosen region, e.g., `ap-southeast-1`)
2. Click "Manage model access"
3. Select your model:
   - **Recommended (cost):** Amazon Nova Lite (`amazon.nova-lite-v1:0`)
   - **Alternative (quality):** Claude Haiku 3.5 (`anthropic.claude-3-5-haiku-20241022-v1:0`)
4. Click "Save changes"
5. Wait for status to show "Access granted"
6. **Copy the full model ID** for the next step

### 2. Set Up IAM User (Optional but Recommended)

For deployment without admin credentials:

1. Go to **IAM** → **Users** → **Create user** (e.g., `bakauradar-deployer`)
2. Attach policies:
   - `AmazonDynamoDBFullAccess`
   - `AmazonS3FullAccess`
   - `AWSCloudFormationFullAccess`
   - `AWSLambda_FullAccess`
   - `AmazonBedrockFullAccess` (or restrict to specific model ARN)
3. Create access key and configure AWS CLI:
   ```bash
   aws configure --profile bakauradar
   ```

### 3. Create S3 Bucket for SAM Artifacts

```bash
aws s3 mb s3://bakauradar-sam-artifacts-$(date +%s) --region ap-southeast-1
```

Save the bucket name; you'll use it in deployment.

---

## Deployment Steps

### 1. Build the SAM Application

```bash
cd c:\Users\adryi\Desktop\BakauRadar
sam build
```

This packages the Lambda functions and creates a `.aws-sam/build/` directory.

### 2. Deploy the Stack

```bash
sam deploy --guided \
  --parameter-overrides ModelId=<YOUR_MODEL_ID> \
  --region ap-southeast-1 \
  --s3-bucket bakauradar-sam-artifacts-<timestamp>
```

When prompted:

```
Stack Name [sam-app]: bakauradar
Region [ap-southeast-1]: ap-southeast-1
Confirm changes before deploy [y/N]: y
Allow SAM CLI IAM role creation [Y/n]: Y
Save parameters to samconfig.toml [Y/n]: Y
```

**Deployment takes ~5–10 minutes.**

### 3. Retrieve Stack Outputs

After deployment:

```bash
aws cloudformation describe-stacks \
  --stack-name bakauradar \
  --region ap-southeast-1 \
  --query 'Stacks[0].Outputs'
```

Save the following:
- **API Gateway endpoint** (for submitting inspections)
- **DynamoDB table name**
- **S3 bucket name** (for reports)

---

## Testing the Deployment

### 1. Submit an Inspection via API

```bash
curl -X POST https://<api-gateway-url>/assessments \
  -H "Content-Type: application/json" \
  -d @tests/events/mng001.json
```

Expected response:

```json
{
  "assessment_id": "<uuid>",
  "status": "RUNNING"
}
```

### 2. Poll for Results

```bash
curl https://<api-gateway-url>/assessments/<assessment_id>
```

Wait for status to change to `COMPLETED` or `COMPLETED_FALLBACK`.

### 3. Download the Report

```bash
aws s3 cp s3://<bucket-name>/reports/<assessment_id>.md .
cat <assessment_id>.md
```

---

## Cost Monitoring

### Set Up AWS Budgets Alert

1. Go to **AWS Budgets** → **Create budget**
2. Budget type: "Spending"
3. Set monthly limit: **$10** (or your preference)
4. Alert threshold: **80%**
5. Notification: Email

### Check Current Spending

```bash
aws ce get-cost-and-usage \
  --time-period Start=2024-01-01,End=2024-01-31 \
  --granularity MONTHLY \
  --metrics BlendedCost \
  --filter file://cost-filter.json
```

---

## Production Hardening

Before sharing the API beyond a demo:

### 1. Add Authentication

Replace API Gateway Open (unauthenticated) with:

- **Cognito User Pool:** For user logins
- **API Key + throttling:** For programmatic access
- **IAM auth:** For AWS-to-AWS communication

### 2. Enable CloudWatch Alarms

Monitor:
- Bedrock throttling errors
- Post-check failure rate
- Lambda execution duration

### 3. Add VPC Endpoints (if sensitive data)

- DynamoDB VPC endpoint
- S3 VPC endpoint

### 4. Encrypt Sensitive Fields

If inspector names are considered PII:
- Enable KMS encryption on DynamoDB
- Restrict S3 bucket access to specific roles

### 5. Add Data Retention Policy

```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket <bucket-name> \
  --lifecycle-configuration file://lifecycle.json
```

Example `lifecycle.json`:

```json
{
  "Rules": [
    {
      "Id": "DeleteReportsAfter90Days",
      "Filter": {"Prefix": "reports/"},
      "Expiration": {"Days": 90}
    }
  ]
}
```

---

## Troubleshooting

### Deployment Fails: "Model not found"

**Cause:** `MODEL_ID` is incorrect or model is not enabled.

**Fix:**
1. Go to Bedrock console → Model access → Copy the exact model ID
2. Redeploy: `sam deploy --parameter-overrides ModelId=<correct-id>`

### API Returns 500: "Bedrock throttling"

**Cause:** Too many requests or model quota exceeded.

**Fix:**
1. Check AWS Bedrock quotas: Bedrock console → Quotas
2. Request quota increase if needed
3. Implement exponential backoff (Lambda already retries 2×)

### Report Shows "COMPLETED_FALLBACK"

**Cause:** Bedrock was unavailable or post-check failed.

**Expected:** This is normal for cost/safety. Reports are still generated.

**To debug:**
```bash
aws logs tail /aws/lambda/narrate --follow
```

Look for `narrate_error` in the execution output.

### DynamoDB Errors: "ConditionalCheckFailedException"

**Cause:** Assessment ID already exists (duplicate submission).

**Fix:** Use a unique `assessment_id` for each inspection.

---

## Cleanup & Cost Termination

To delete the stack and stop incurring costs:

```bash
aws cloudformation delete-stack --stack-name bakauradar --region ap-southeast-1
```

Verify deletion:

```bash
aws cloudformation describe-stacks --stack-name bakauradar --region ap-southeast-1
# Should return: Stack does not exist
```

---

## Monitoring & Observability

### View Logs

```bash
# All Lambda logs
aws logs tail /aws/lambda/ --follow

# Specific function
aws logs tail /aws/lambda/validate --follow
```

### CloudWatch Metrics

1. Go to **CloudWatch** → **Metrics** → **Lambda**
2. Monitor:
   - Invocations (should scale with submissions)
   - Duration (validate ~50ms, narrate ~2000ms)
   - Errors (should be ~0%)

### Custom Metrics

Add to Lambda environment to track:
- `fallback_rate` = (COMPLETED_FALLBACK / total) * 100
- `postcheck_fail_rate`
- `bedrock_latency_ms`

---

## Scaling

### For 1,000 assessments/month:

- **Lambda:** Automatic (default concurrency: 1000)
- **DynamoDB:** On-demand (auto-scales)
- **Bedrock:** Monitor quotas; request increase if needed
- **Cost:** ~$3–5/month

### For 10,000+ assessments/month:

- **Consider:** Batch processing with SQS → Lambda
- **Consider:** Reserved Bedrock capacity (if available)
- **Cost:** ~$30–50/month

---

## Disaster Recovery

### Backup Reports

S3 versioning is enabled. To restore a report:

```bash
aws s3api get-object-version \
  --bucket <bucket-name> \
  --key reports/<assessment_id>.md \
  --version-id <version-id> \
  <local-file>
```

### Backup DynamoDB

Enable point-in-time recovery (PITR):

```bash
aws dynamodb update-continuous-backups \
  --table-name MangroveAssessments \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true
```

### Redeploy After Deletion

```bash
sam build
sam deploy --parameter-overrides ModelId=<MODEL_ID>
```

---

## Support & Escalation

| Issue | Escalation Path |
|---|---|
| Bedrock quota exceeded | AWS Support → Service Quotas increase |
| DynamoDB throttling | Auto-scales (on-demand), or increase provisioned capacity |
| API Gateway errors | CloudWatch logs → Check Lambda execution errors |
| Report quality | Review post-check logic; consider different Bedrock model |

---

## Next Steps

1. ✅ Test locally: `pytest tests/ -v`
2. ✅ Enable Bedrock model
3. ✅ Deploy: `sam deploy --guided`
4. ✅ Test API: `curl -X POST ...`
5. ✅ Set up AWS Budgets alert
6. ✅ Monitor CloudWatch metrics
7. ✅ Share API endpoint with inspectors

---

**Deployment Guide Version:** 1.0  
**Last Updated:** 2024-01-15  
**For support:** See README.md
