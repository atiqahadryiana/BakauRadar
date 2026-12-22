# BakauRadar Operations Guide

Quick reference for testing, monitoring, and operating the deployed system.

---

## Quick Links

| Resource | URL/ARN |
|----------|---------|
| **Frontend** | http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com |
| **Step Functions** | arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-zBjUtrxEy7Dz |
| **DynamoDB Table** | MangroveAssessments (ap-southeast-5) |
| **Reports Bucket** | s3://bakauradar-reports-318095823588/ |
| **CloudFormation Stack** | bakauradar-app (ap-southeast-5) |

---

## Testing the Pipeline

### Method 1: Python Script (Recommended)

```bash
cd c:\Users\adryi\Desktop\BakauRadar
python test-step-function.py
```

This script will:
1. Start a Step Functions execution with MNG-001 test data
2. Poll for completion (up to 5 minutes)
3. Display execution history and output
4. Check DynamoDB and S3 for results

### Method 2: AWS Console

1. Navigate to **AWS Step Functions** in ap-southeast-5
2. Click **StepFunction-zBjUtrxEy7Dz**
3. Click **Start Execution**
4. Paste test input (see example below)
5. Click **Start**

**Test Input Example:**
```json
{
  "input": {
    "tree_id": "TEST-001",
    "species": "Rhizophora apiculata",
    "height_m": null,
    "trunk_diameter_cm": 25,
    "tree_condition": "Fair",
    "root_condition": "Partially exposed roots",
    "leaf_condition": "Healthy",
    "soil_condition": null,
    "erosion_signs": "Visible erosion near the tree",
    "water_condition": "Brackish",
    "physical_damage": null,
    "observations": "Tree located near tidal zone",
    "inspection_date": "2026-12-06",
    "inspector_name": "John Smith"
  }
}
```

### Method 3: Direct Lambda Test (Single Step)

Test the Validate Lambda:
```bash
aws lambda invoke \
  --function-name bakauradar-validate \
  --payload '{"input":{"tree_id":"TEST-001","species":"Rhizophora apiculata"}}' \
  --region ap-southeast-5 \
  --profile sandbox \
  response.json
  
cat response.json
```

---

## Monitoring

### View Recent Executions

```bash
aws stepfunctions list-executions \
  --state-machine-arn arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-zBjUtrxEy7Dz \
  --region ap-southeast-5 \
  --profile sandbox \
  --query 'executions[0:5].{Name:name,Status:status,StartDate:startDate}'
```

### Get Execution Details

```bash
aws stepfunctions describe-execution \
  --execution-arn arn:aws:states:ap-southeast-5:318095823588:execution:StepFunction-zBjUtrxEy7Dz:EXECUTION_NAME \
  --region ap-southeast-5 \
  --profile sandbox
```

### View Execution History

```bash
aws stepfunctions get-execution-history \
  --execution-arn arn:aws:states:ap-southeast-5:318095823588:execution:StepFunction-zBjUtrxEy7Dz:EXECUTION_NAME \
  --region ap-southeast-5 \
  --profile sandbox
```

### Check Lambda Logs

```bash
aws logs tail /aws/lambda/bakauradar-validate --follow \
  --region ap-southeast-5 \
  --profile sandbox
```

### View Generated Reports

```bash
# List reports in S3
aws s3 ls s3://bakauradar-reports-318095823588/ \
  --region ap-southeast-5 \
  --profile sandbox

# Download a specific report
aws s3 cp s3://bakauradar-reports-318095823588/REPORT_NAME.md . \
  --region ap-southeast-5 \
  --profile sandbox
```

### Check DynamoDB Assessments

```bash
aws dynamodb scan \
  --table-name MangroveAssessments \
  --region ap-southeast-5 \
  --profile sandbox \
  --output table
```

---

## Common Operations

### Redeploy Stack (After Code Changes)

```bash
cd c:\Users\adryi\Desktop\BakauRadar

# Update Lambda code in src/*/app.py as needed

# Rebuild and deploy
sam build --use-container
sam deploy --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox \
  --no-confirm-changeset
```

### Upload Updated Frontend

```bash
aws s3 sync frontend/ s3://bakauradar-frontend-318095823588/ \
  --delete \
  --cache-control no-cache \
  --region ap-southeast-5 \
  --profile sandbox
```

### Check Stack Status

```bash
aws cloudformation describe-stacks \
  --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox \
  --query 'Stacks[0].{Status:StackStatus,CreationTime:CreationTime}'
```

### Delete Stack (Cleanup)

```bash
# Empty S3 buckets first
aws s3 rm s3://bakauradar-frontend-318095823588 --recursive \
  --region ap-southeast-5 --profile sandbox

aws s3 rm s3://bakauradar-reports-318095823588 --recursive \
  --region ap-southeast-5 --profile sandbox

# Delete stack
aws cloudformation delete-stack \
  --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox
```

---

## Lambda Function Details

### bakauradar-validate
- **Input:** Raw inspection form data
- **Output:** Validation status + completeness score
- **Error Handling:** Returns `{valid: false, errors: [...]}`
- **Timeout:** 60s

### bakauradar-rules
- **Input:** Validated inspection data
- **Output:** Risk classification + risk factors
- **Logic:** Rule-based classification engine
- **Timeout:** 60s

### bakauradar-narrate
- **Input:** Validated + classified data
- **Output:** Narrative text (AI or fallback)
- **Fallback:** Rule-based template if Bedrock unavailable
- **Timeout:** 90s

### bakauradar-postcheck
- **Input:** Assessment with narrative
- **Output:** Sanitized assessment + status
- **Validation:** Cross-checks findings coherence
- **Timeout:** 60s

### bakauradar-render
- **Input:** Final assessment
- **Output:** Markdown report + assessment ID
- **Side Effects:** Saves to DynamoDB + S3
- **Timeout:** 60s

---

## Debugging

### Lambda Function Fails

1. Check CloudWatch logs:
   ```bash
   aws logs tail /aws/lambda/FUNCTION_NAME --follow --region ap-southeast-5 --profile sandbox
   ```

2. Look for error type (ImportError, KeyError, etc.)

3. If `ModuleNotFoundError: common`:
   - Verify `src/FUNCTION/common/` directory exists
   - Redeploy with `sam deploy`

### Step Functions Execution Fails

1. Get execution history:
   ```bash
   aws stepfunctions get-execution-history --execution-arn ARN --region ap-southeast-5 --profile sandbox
   ```

2. Check which state failed (look for `TaskFailed` event)

3. View that Lambda's logs

4. Retry execution:
   ```bash
   aws stepfunctions start-execution --state-machine-arn ARN --name RETRY_NAME --input '{}' ...
   ```

### High DynamoDB Latency

- DynamoDB is on-demand, so no capacity limits
- Check AWS Status dashboard for regional issues
- Monitor CloudWatch metrics for read/write capacity used

### Reports Not Generated

1. Check S3 bucket policy:
   ```bash
   aws s3api get-bucket-policy --bucket bakauradar-reports-318095823588 --region ap-southeast-5 --profile sandbox
   ```

2. Verify Lambda IAM role has `s3:PutObject` permission

3. Check Lambda logs for S3 errors

---

## Performance Baselines

### Normal Execution Timing

| Step | Duration | Notes |
|------|----------|-------|
| Validate | 200ms | Lightweight validation |
| Rules | 200-250ms | Rule evaluation |
| Narrate | 800-1500ms | Bedrock call or template fallback |
| PostCheck | 200-250ms | Coherence checks |
| Render | 200-300ms | Markdown generation + S3 write |
| **Total** | **1.6-3.0s** | Typical end-to-end |

### Cost per Execution (100 Inv./Month Average)

| Component | Cost |
|-----------|------|
| Lambda (2.5s @ 512MB) | $0.0000042 |
| DynamoDB (1 write) | $0.00000125 |
| Step Functions (1 exec) | $0.000025 |
| S3 (1 write) | Negligible |
| **Total** | **~$0.000031** |

---

## Configuration Files

### Template Configuration

**File:** `template.yaml`

Key parameters:
- `ModelId`: Bedrock model (default: anthropic.claude-opus-5)
- `Timeout`: Lambda timeout in seconds (default: 60, Narrate: 90)
- `MemorySize`: Lambda memory (default: 512 MB)

### Environment Variables

Set in Lambda via CloudFormation:
- `TABLE`: DynamoDB table name (MangroveAssessments)
- `BUCKET`: Reports S3 bucket (bakauradar-reports-318095823588)
- `MODEL_ID`: Bedrock model (anthropic.claude-opus-5)

---

## Useful AWS CLI Commands Reference

```bash
# List Lambda functions
aws lambda list-functions --region ap-southeast-5 --profile sandbox

# Get Lambda configuration
aws lambda get-function-configuration --function-name bakauradar-validate \
  --region ap-southeast-5 --profile sandbox

# Update Lambda environment variable
aws lambda update-function-configuration \
  --function-name bakauradar-validate \
  --environment "Variables={MODEL_ID=anthropic.claude-opus-5}" \
  --region ap-southeast-5 --profile sandbox

# Invoke Lambda synchronously
aws lambda invoke --function-name bakauradar-validate \
  --payload file://test-payload.json \
  --region ap-southeast-5 --profile sandbox response.json

# Update CloudFormation stack
aws cloudformation update-stack --stack-name bakauradar-app \
  --template-body file://template.yaml \
  --capabilities CAPABILITY_IAM \
  --region ap-southeast-5 --profile sandbox

# Get stack events
aws cloudformation describe-stack-events --stack-name bakauradar-app \
  --region ap-southeast-5 --profile sandbox
```

---

## Support Contacts

- **AWS Sandbox Account Owner:** (your-email@example.com)
- **Issue Tracking:** GitHub Issues or Jira
- **AWS Support:** Use AWS Support Plan for account 318095823588

---

## Checklists

### Daily Operations
- [ ] Check Step Functions execution success rate
- [ ] Verify no Lambda errors in CloudWatch
- [ ] Spot-check generated reports for quality
- [ ] Monitor S3 storage size

### Weekly
- [ ] Review cost breakdown in AWS Billing
- [ ] Check for any failed executions
- [ ] Verify backend availability
- [ ] Test frontend form loading

### Monthly
- [ ] Run full pipeline test with fresh data
- [ ] Review and update REDEPLOY.md
- [ ] Check Bedrock model availability
- [ ] Assess auto-scaling needs

---

**Last Updated:** 2026-12-06  
**Next Review:** 2026-12-13
