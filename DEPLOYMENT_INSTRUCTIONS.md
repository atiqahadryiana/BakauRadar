# BakauRadar Deployment Guide

**Date**: December 6, 2026  
**Version**: 1.0.0  
**Status**: ✅ Ready for Deployment  
**Build Status**: ✅ Build Successful  

---

## Current Status

✅ **Frontend (Next.js)**: Successfully built and ready  
✅ **Backend (SAM)**: Built and ready for deployment  
✅ **Components**: All new features integrated  
✅ **Code**: Merged to main branch on GitHub  

---

## What's New in This Release

### **UI/UX Enhancements**
- Professional green gradient mangrove background
- Two-panel dashboard layout (left: form, right: results)
- Modern shadcn/ui component library
- Responsive design for all devices

### **Measurement System**
- Flexible unit toggle (meters/centimeters)
- Height, Diameter, Canopy Area, Root Spread inputs
- Dynamic placeholders and unit indicators

### **Pre-Report Analysis** (3-step validation)
1. **Information Validation Check**
   - Verify all required fields
   - Show completion percentage
   - Item-by-item status review

2. **Tree Condition Analysis**
   - AI-generated health assessment
   - System-by-system breakdown
   - Risk level determination (Low/Medium/High/Critical)

3. **Recommended Actions**
   - Priority-based recommendations
   - Timeline and cost estimates
   - Next steps checklist

### **Code Quality**
- Full TypeScript support
- Accessible components (WCAG 2.1 AA)
- Responsive mobile-first design
- Production-ready architecture

---

## Deployment Steps

### **Step 1: Configure AWS Credentials**

#### Option A: AWS CLI Configuration
```bash
aws configure --profile bakauradar
# Enter Access Key ID: YOUR_KEY
# Enter Secret Access Key: YOUR_SECRET
# Default region: ap-southeast-5
# Default output format: json
```

#### Option B: Environment Variables
```powershell
$env:AWS_ACCESS_KEY_ID = "your-access-key"
$env:AWS_SECRET_ACCESS_KEY = "your-secret-key"
$env:AWS_DEFAULT_REGION = "ap-southeast-5"
```

#### Option C: AWS SSO (Recommended for Teams)
```bash
aws sso login --profile bakauradar
```

### **Step 2: Create SAM Deployment Bucket**

```bash
# Create bucket for SAM artifacts
aws s3 mb s3://bakauradar-sam-artifacts-$(date +%s) --region ap-southeast-5

# Save bucket name for later use
$BUCKET_NAME = "bakauradar-sam-artifacts-YOUR_TIMESTAMP"
```

### **Step 3: Deploy Backend (SAM Stack)**

```bash
# Build SAM application (already done - cached in .aws-sam/)
sam build

# Deploy to AWS
sam deploy \
  --stack-name bakauradar-stack \
  --region ap-southeast-5 \
  --s3-bucket $BUCKET_NAME \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides ModelId=anthropic.claude-opus-5

# Follow the prompts or use --no-confirm-changeset to skip
```

**Expected Output:**
```
CloudFormation outputs:
Key                 Value
─────────────────────────────────────
ApiEndpoint         https://xyz.execute-api.ap-southeast-5.amazonaws.com/prod
AssessmentsBucket   bakauradar-reports-318095823588
FrontendBucket      bakauradar-frontend-318095823588
StepFunctionArn     arn:aws:states:ap-southeast-5:...
```

### **Step 4: Build and Deploy Frontend**

```bash
# Build Next.js application (already done - cached in .next/)
npm run build

# Export static site
npm run export

# Upload to S3 frontend bucket
aws s3 sync out/ s3://bakauradar-frontend-318095823588/ \
  --delete \
  --region ap-southeast-5

# Enable S3 website hosting
aws s3 website s3://bakauradar-frontend-318095823588/ \
  --index-document index.html \
  --error-document 404.html \
  --region ap-southeast-5
```

### **Step 5: Configure CORS and Permissions**

```bash
# Update frontend bucket policy (public read)
aws s3api put-bucket-policy \
  --bucket bakauradar-frontend-318095823588 \
  --policy file://policy.json \
  --region ap-southeast-5

# Update CORS for API access
aws s3api put-bucket-cors \
  --bucket bakauradar-reports-318095823588 \
  --cors-configuration file://cors.json \
  --region ap-southeast-5
```

### **Step 6: Verify Deployment**

```bash
# Test API endpoint
curl https://xyz.execute-api.ap-southeast-5.amazonaws.com/prod/health

# Access frontend
open http://bakauradar-frontend-318095823588.s3-website.ap-southeast-5.amazonaws.com

# Check Lambda functions
aws lambda list-functions --region ap-southeast-5 | grep bakauradar
```

---

## Environment Configuration

### **Backend (SAM) - Automatically Deployed**
- **API Gateway**: REST API endpoint
- **Lambda Functions** (6 total):
  - ValidateFn: Input validation
  - RulesFn: Business rules
  - NarrateFn: AI narration (Bedrock)
  - PostCheckFn: Post-processing
  - RenderFn: Report generation
  - SubmitFn: Form submission handler
- **Step Functions**: 5-step pipeline
- **DynamoDB**: MangroveAssessments table
- **S3**: Report storage and frontend hosting
- **IAM Roles**: Function permissions

### **Frontend (Next.js) - Manually Deployed**
- **Framework**: Next.js 15.5
- **Components**: React 19 with shadcn/ui
- **Styling**: Tailwind CSS 4.1
- **API Endpoint**: Configured in `frontend/config.js`
- **Features**: 
  - Maps (Leaflet + OpenStreetMap)
  - Multi-page form (Tabs)
  - Real-time preview
  - Measurement units toggle

---

## Configuration Files

### **API Endpoint** (`frontend/config.js`)
```javascript
export const API_ENDPOINT = 'https://xyz.execute-api.ap-southeast-5.amazonaws.com/prod'
```

Update this after deployment with actual API Gateway URL.

### **Backend Parameters** (`template.yaml`)
```yaml
Parameters:
  ModelId: 'anthropic.claude-opus-5'  # Bedrock model
  Region: 'ap-southeast-5'            # AWS region
```

### **Environment Variables** (Lambda)
```
TABLE: MangroveAssessments
BUCKET: bakauradar-reports-{ACCOUNT_ID}
MODEL_ID: anthropic.claude-opus-5
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] AWS credentials configured
- [ ] AWS region set to ap-southeast-5
- [ ] Bedrock access enabled in account
- [ ] Node.js 18+ installed
- [ ] Python 3.12 installed
- [ ] SAM CLI installed
- [ ] AWS CLI installed

### Deployment
- [ ] Frontend built (`npm run build`)
- [ ] Backend SAM built (`sam build`)
- [ ] S3 artifact bucket created
- [ ] SAM stack deployed (`sam deploy`)
- [ ] API endpoint retrieved
- [ ] Frontend config updated
- [ ] Frontend uploaded to S3
- [ ] S3 website hosting enabled
- [ ] Permissions and CORS configured

### Post-Deployment
- [ ] API endpoint accessible
- [ ] Frontend website loads
- [ ] Form submission works
- [ ] Maps display correctly
- [ ] Report generation works
- [ ] All Lambda functions healthy
- [ ] DynamoDB table accessible
- [ ] S3 buckets public (frontend only)
- [ ] CloudFormation stack complete

---

## Troubleshooting

### **AWS Credentials Error**
```
Error: Unable to locate credentials
```
**Solution**: 
```bash
aws configure --profile bakauradar
# or
$env:AWS_ACCESS_KEY_ID = "your-key"
$env:AWS_SECRET_ACCESS_KEY = "your-secret"
```

### **S3 Bucket Already Exists**
```
Error: make_bucket failed: s3://... The bucket already exists
```
**Solution**: Use a unique bucket name with timestamp
```bash
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
aws s3 mb s3://bakauradar-sam-artifacts-$timestamp
```

### **Lambda Timeout**
```
Task timed out after 60 seconds
```
**Solution**: Increase timeout in template.yaml
```yaml
Timeout: 300  # 5 minutes
```

### **API CORS Issues**
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Enable CORS on API Gateway
```bash
sam deploy --capabilities CAPABILITY_NAMED_IAM
```

### **Frontend Not Loading Maps**
```
Leaflet tiles not displaying
```
**Solution**: Check HTTPS requirement
- OpenStreetMap requires HTTPS
- Use S3 website endpoint with CloudFront for HTTPS
- Or enable S3 static hosting on domain with ACM certificate

---

## Production Checklist

### Security
- [ ] Enable S3 bucket encryption
- [ ] Enable DynamoDB encryption
- [ ] Configure IAM policies (least privilege)
- [ ] Enable API key on API Gateway
- [ ] Set up WAF rules
- [ ] Enable CloudTrail logging
- [ ] Use VPC endpoints for private access

### Monitoring
- [ ] Enable CloudWatch logs
- [ ] Set up alarms for Lambda errors
- [ ] Monitor DynamoDB capacity
- [ ] Track API Gateway latency
- [ ] Monitor S3 usage

### Scaling
- [ ] Use on-demand DynamoDB billing
- [ ] Enable Lambda reserved concurrency
- [ ] Use CloudFront for static assets
- [ ] Consider API Gateway caching

### Backup & Recovery
- [ ] Enable DynamoDB point-in-time recovery
- [ ] Enable S3 versioning
- [ ] Set up backup bucket
- [ ] Document recovery procedures

---

## Commands Quick Reference

```bash
# Build everything
npm run build           # Next.js frontend
sam build             # SAM backend

# Deploy
sam deploy \
  --stack-name bakauradar-stack \
  --region ap-southeast-5 \
  --s3-bucket $BUCKET_NAME \
  --capabilities CAPABILITY_IAM

# Update frontend
aws s3 sync out/ s3://bakauradar-frontend-{ACCOUNT_ID}/ --delete

# Check deployment
aws cloudformation describe-stacks \
  --stack-name bakauradar-stack \
  --region ap-southeast-5

# View API endpoints
aws apigateway get-rest-apis --region ap-southeast-5

# Monitor Lambda
aws logs tail /aws/lambda/ --follow --region ap-southeast-5
```

---

## URLs After Deployment

### Frontend
```
http://bakauradar-frontend-{ACCOUNT_ID}.s3-website.ap-southeast-5.amazonaws.com
```

### API
```
https://{API_ID}.execute-api.ap-southeast-5.amazonaws.com/prod
```

### CloudFormation Stack
```
https://console.aws.amazon.com/cloudformation/home?region=ap-southeast-5
```

### DynamoDB Table
```
https://console.aws.amazon.com/dynamodb/home?region=ap-southeast-5#tables:
```

---

## Support

### Documentation
- Architecture: `SYSTEM_ARCHITECTURE_WITH_MAPS.md`
- Measurements: `MEASUREMENT_UNITS_GUIDE.md`
- Pre-Report Analysis: `PRE_REPORT_ANALYSIS_GUIDE.md`
- UI Components: `UI_STYLING_IMPLEMENTATION.md`

### GitHub
- Repository: https://github.com/atiqahadryiana/BakauRadar
- Branch: main (production)
- Commits: Latest deployment tag

### AWS Account
- Region: ap-southeast-5 (Singapore)
- Account: 318095823588
- Service: Bedrock API access required

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Dec 6, 2026 | Initial production release |
| - | - | UI/UX redesign |
| - | - | Measurement units system |
| - | - | Pre-report analysis components |
| - | - | Full TypeScript support |

---

## Next Steps

1. **Configure AWS credentials** (if not already done)
2. **Run deployment commands** from Step 2-6
3. **Verify all systems** are operational
4. **Test inspection workflow** end-to-end
5. **Monitor production logs** for issues

---

**Deployment Ready**: ✅ Build Successful  
**Status**: Ready for AWS deployment  
**Next Step**: Configure AWS credentials and run deployment commands  

For detailed deployment, run:
```bash
sam deploy --guided
```

This will walk through interactive setup.

---

**Last Updated**: December 6, 2026  
**Maintained By**: BakauRadar Development Team  
