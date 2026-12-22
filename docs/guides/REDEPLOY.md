# BakauRadar – Redeployment Guide

## Deployment Summary

**Project:** BakauRadar (AI Mangrove Inspection & Risk Assessment)  
**Deployment Date:** 2026-12-06  
**Status:** ✅ Successfully deployed to AWS Sandbox  
**Region:** ap-southeast-5  
**Account ID:** 318095823588  

---

## Stack Information

**Stack Name:** `bakauradar-app`  
**Stack Status:** `CREATE_COMPLETE`  

### Resources Deployed

- ✅ **DynamoDB Table:** MangroveAssessments
- ✅ **S3 Buckets:** 
  - Frontend: `bakauradar-frontend-318095823588`
  - Reports: `bakauradar-reports-318095823588`
- ✅ **Lambda Functions:** validate, rules, postcheck, narrate, render (5 functions)
- ✅ **Step Functions:** BakauRadar assessment pipeline
- ✅ **IAM Roles:** LambdaRole, StepFunctionRole

### Stack Outputs

```
FrontendUrl: http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com
FrontendBucketName: bakauradar-frontend-318095823588
ReportBucketName: bakauradar-reports-318095823588
DynamoDBTableName: MangroveAssessments
StepFunctionArn: arn:aws:states:ap-southeast-5:318095823588:stateMachine:StepFunction-OGVcezUWO50w
```

---

## Redeployment Instructions

### Prerequisites

1. AWS CLI v2.43.3 or later: `aws --version`
2. AWS SAM CLI v1.174.1 or later: `sam --version`
3. AWS Sandbox account with Bedrock access enabled
4. Git (for version control)

### Step 1: Authenticate

```bash
aws sso login --profile sandbox
```

Verify with:
```bash
aws sts get-caller-identity --profile sandbox --region ap-southeast-5
```

Expected output: Account ID `318095823588`

### Step 2: Delete Existing Stack (if redeploy in same account)

```bash
aws cloudformation delete-stack --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
aws cloudformation wait stack-delete-complete --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
```

### Step 3: Deploy

```bash
cd /path/to/BakauRadar
sam deploy --template-file template.yaml --stack-name bakauradar-app --resolve-s3 --capabilities CAPABILITY_IAM --region ap-southeast-5 --profile sandbox --no-confirm-changeset
```

### Step 4: Upload Frontend

After deployment completes, get the FrontendBucketName from stack outputs:

```bash
aws s3 sync frontend/ s3://<FrontendBucketName>/ --delete --cache-control no-cache --region ap-southeast-5 --profile sandbox
```

### Step 5: Verify Deployment

```bash
aws cloudformation describe-stacks --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox --query 'Stacks[0].StackStatus'
```

Expected output: `CREATE_COMPLETE`

---

## Important Notes

### Cost Control

- **DynamoDB:** On-demand pricing (~$1.25 per million read/write units)
- **Lambda:** 36.5M free tier seconds/month (each function ~100ms per call)
- **Bedrock:** Charges per input/output tokens (~$0.00165 per inspection with Nova Lite)
- **S3:** Storage + requests (minimal for prototype)

**Estimated monthly cost (1000 inspections):** $3–5 USD

### Limitations in Sandbox

1. **No CloudFront distribution** – Sandbox restricts public bucket policies
2. **No API Gateway HTTP API integration** – Using Step Functions directly instead
3. **Bedrock model availability** – Verify with `aws bedrock list-foundation-models`

### Next Steps After Deployment

1. Create a simple API wrapper Lambda to invoke Step Functions
2. Add authentication (Cognito or API Gateway API Keys)
3. Set up CloudWatch alarms for cost and error monitoring
4. Configure SNS notifications for assessment completion

---

## Troubleshooting

### Stack Creation Fails

**Error:** `ROLLBACK_COMPLETE`

**Solutions:**
1. Check IAM permissions: `aws sts get-caller-identity`
2. Verify region: `--region ap-southeast-5`
3. Check Lambda code for syntax errors: `sam validate --template template.yaml`
4. Delete failed stack and retry

### Frontend Not Loading

**Error:** 403 Forbidden or 404 Not Found

**Solutions:**
1. Verify S3 bucket policy: `aws s3api get-bucket-policy --bucket bakauradar-frontend-318095823588`
2. Check website configuration: `aws s3api get-bucket-website --bucket bakauradar-frontend-318095823588`
3. Re-upload files: `aws s3 sync frontend/ s3://bakauradar-frontend-318095823588/ --delete`

### Lambda Timeout or Throttling

**Solutions:**
1. Increase Lambda timeout in template.yaml (Narrate function: TimeoutSeconds)
2. Check Bedrock model availability: `aws bedrock list-foundation-models --region ap-southeast-5 --profile sandbox`
3. Monitor CloudWatch logs: `aws logs tail /aws/lambda/bakauradar-narrate --follow`

---

## Cleanup

To remove all resources and stop incurring costs:

```bash
aws cloudformation delete-stack --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
```

Verify deletion:

```bash
aws cloudformation describe-stacks --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox
```

Expected: Stack not found error (normal)

---

## Commands Quick Reference

| Task | Command |
|---|---|
| **Deploy** | `sam deploy --template-file template.yaml --stack-name bakauradar-app --resolve-s3 --capabilities CAPABILITY_IAM --region ap-southeast-5 --profile sandbox --no-confirm-changeset` |
| **Upload frontend** | `aws s3 sync frontend/ s3://<bucket>/ --delete --cache-control no-cache --region ap-southeast-5 --profile sandbox` |
| **Check status** | `aws cloudformation describe-stacks --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox` |
| **View logs** | `aws logs tail /aws/lambda/bakauradar-<function> --follow --region ap-southeast-5 --profile sandbox` |
| **Delete stack** | `aws cloudformation delete-stack --stack-name bakauradar-app --region ap-southeast-5 --profile sandbox` |

---

## Support

For issues or questions:

1. Check CloudFormation events: `aws cloudformation describe-stack-events --stack-name bakauradar-app`
2. Review Lambda logs: `aws logs tail /aws/lambda/bakauradar-* --follow`
3. Test Step Functions: Invoke manually via AWS Console
4. Validate template: `sam validate --template template.yaml --region ap-southeast-5 --profile sandbox`

---

**To redeploy in a new sandbox:**
1. Paste Prompt 2 (Tool Setup) to your new sandbox environment
2. Update Account ID in this document
3. Follow the Redeployment Instructions above
