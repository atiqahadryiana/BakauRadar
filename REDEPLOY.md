# BakauRadar AWS Sandbox Deployment - Redeploy Guide

## Current Deployment Information

**Stack Name**: bakauradar-app  
**Region**: ap-southeast-5 (Singapore)  
**Account ID**: 318095823588  
**Deployment Date**: December 6, 2026  
**Status**: ✅ Operational  

## Stack Outputs

| Output | Value |
|--------|-------|
| **API Endpoint** | https://966z5tiauh.execute-api.ap-southeast-5.amazonaws.com/prod |
| **Frontend URL** | http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com |
| **Frontend Bucket** | bakauradar-frontend-318095823588 |
| **Report Bucket** | bakauradar-reports-318095823588 |
| **DynamoDB Table** | MangroveAssessments |
| **Step Function ARN** | arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-* |

## Exact Deployment Commands Executed

```bash
# Step 0: Verified tools
aws --version
sam --version

# Step 1: AWS SSO Login
aws sso login --profile sandbox
aws sts get-caller-identity --profile sandbox
# Returns: Account 318095823588 ✓

# Step 2: Bedrock availability check
aws bedrock list-foundation-models --profile sandbox --region ap-southeast-5
# Shows: anthropic.claude-opus-5 available ✓

# Step 3: SAM Validation
sam validate --lint --template template.yaml
# Result: Valid SAM Template ✓

# Step 4: SAM Deploy
sam deploy \
  --template-file template.yaml \
  --stack-name bakauradar-app \
  --resolve-s3 \
  --capabilities CAPABILITY_IAM \
  --region ap-southeast-5 \
  --profile sandbox \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset
# Result: Successfully created/updated stack ✓

# Step 5: Configure Frontend
# Created: frontend/config.js
# Content: API endpoint and config

# Step 6: Upload Frontend to S3
aws s3 sync frontend/ s3://bakauradar-frontend-318095823588/ \
  --delete \
  --cache-control "no-cache" \
  --profile sandbox \
  --region ap-southeast-5
# Result: 2 files uploaded (index.html, config.js) ✓
```

## To Redeploy in a New Sandbox

**Follow these steps in order:**

### 1. Get New Account ID
Obtain your new 12-digit AWS sandbox Account ID from your Active lease.

### 2. Update AWS SSO Configuration
Create/update `~/.aws/config` with:
```ini
[sso-session sandbox]
sso_start_url = https://eliteacademy.awsapps.com/start
sso_region = ap-southeast-1
sso_registration_scopes = sso:account:access

[profile sandbox]
sso_session = sandbox
sso_account_id = YOUR_NEW_ACCOUNT_ID
sso_role_name = myisb_IsbUsersPS
region = ap-southeast-5
output = json
```

### 3. Login to New Sandbox
```bash
aws sso login --profile sandbox
aws sts get-caller-identity --profile sandbox
# Verify it shows your new Account ID
```

### 4. Deploy Backend
From the BakauRadar project directory:
```bash
sam validate --lint --template template.yaml

sam deploy \
  --template-file template.yaml \
  --stack-name bakauradar-app \
  --resolve-s3 \
  --capabilities CAPABILITY_IAM \
  --region ap-southeast-5 \
  --profile sandbox \
  --no-confirm-changeset \
  --no-fail-on-empty-changeset
```

### 5. Update Frontend Config
After deployment completes, extract the API endpoint from stack outputs and update `frontend/config.js`:
```javascript
export const API_ENDPOINT = 'https://YOUR_NEW_API_ID.execute-api.ap-southeast-5.amazonaws.com/prod'
export const API_KEY = ''
```

### 6. Upload Frontend
```bash
aws s3 sync frontend/ s3://bakauradar-frontend-YOUR_NEW_ACCOUNT_ID/ \
  --delete \
  --cache-control "no-cache" \
  --profile sandbox \
  --region ap-southeast-5
```

## Verification Steps

### Check Stack Status
```bash
aws cloudformation describe-stacks \
  --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox
```

### View Stack Outputs
```bash
aws cloudformation describe-stacks \
  --stack-name bakauradar-app \
  --region ap-southeast-5 \
  --profile sandbox \
  --query 'Stacks[0].Outputs' \
  --output table
```

### Check Lambda Functions
```bash
aws lambda list-functions \
  --profile sandbox \
  --region ap-southeast-5 \
  --query "Functions[?contains(FunctionName, 'bakauradar')].FunctionName"
```

### View Lambda Logs
```bash
aws logs tail /aws/lambda/bakauradar-submit \
  --follow \
  --profile sandbox \
  --region ap-southeast-5
```

### Test API Endpoint
```bash
curl -X POST https://YOUR_API_ENDPOINT/assessments \
  -H "Content-Type: application/json" \
  -d '{"input":{"tree_id":"TEST","species":"Rhizophora"}}'
```

## Important Notes

**No Changes Needed to**:
- `template.yaml` - Deploy as-is to new account
- Lambda function code - No modifications
- DynamoDB schema - Already configured in template
- S3 bucket configuration - Automated in template

**What Changes Between Deployments**:
- Account ID in bucket names (auto-generated)
- API Gateway ID (auto-generated)
- Stack resource ARNs (account-specific)
- S3 website endpoint URL (account-specific)

**AWS SSO Session Management**:
- Login expires after some time
- If you get "Token has expired", run `aws sso login --profile sandbox` again
- Session tokens stored locally (no password needed after initial login)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Token has expired" | Run `aws sso login --profile sandbox` |
| Stack update fails | Check S3 artifact bucket exists and has permissions |
| Lambda timeouts | Increase timeout in template.yaml (currently 60s) |
| Website not loading | Verify S3 bucket policy allows public read |
| API returns 403 | Check IAM role permissions in template.yaml |

## Files in Repository

- `template.yaml` - SAM infrastructure template (unchanged, reusable)
- `frontend/` - React Next.js application (unchanged)
- `src/` - Lambda function code (unchanged)
- `frontend/config.js` - API configuration (update with new endpoint)
- `REDEPLOY.md` - This file

## Support

For issues:
1. Check AWS CloudFormation Events tab for detailed error messages
2. Review Lambda execution logs in CloudWatch
3. Verify IAM permissions for the SSO role
4. Ensure Bedrock model is accessible in your account

---

**To redeploy to new sandbox:**
1. Get new Account ID from your Active lease
2. Update ~/.aws/config with new account ID
3. Run: `aws sso login --profile sandbox`
4. Run the SAM deploy commands from section "Exact Deployment Commands Executed"
5. Update frontend/config.js with new API endpoint
6. Run S3 sync to upload frontend

**All commands are reusable - just change the Account ID in paths.**
