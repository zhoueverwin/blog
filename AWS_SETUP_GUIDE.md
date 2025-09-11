# AWS S3 + CloudFront Setup Guide

## Prerequisites

1. **AWS Account**: Create an account at [aws.amazon.com](https://aws.amazon.com/)
2. **AWS CLI**: Install and configure with `aws configure`
3. **IAM User**: Create a user with S3 and CloudFront permissions

## Step 1: Create S3 Bucket

### Using AWS CLI
```bash
# Create S3 bucket (bucket names must be globally unique)
aws s3 mb s3://your-app-bucket-name --region us-east-1

# Enable static website hosting
aws s3 website s3://your-app-bucket-name \
  --index-document index.html \
  --error-document index.html

# Verify bucket creation
aws s3 ls s3://your-app-bucket-name/
```

### Using AWS Console
1. Go to S3 service
2. Click "Create bucket"
3. Enter unique bucket name (e.g., `my-app-production-2024`)
4. Choose region (us-east-1 recommended for CloudFront)
5. Uncheck "Block all public access"
6. Enable "Static website hosting" in Properties tab
7. Set index document: `index.html`
8. Set error document: `index.html`

## Step 2: Configure Bucket Policy

Create `s3-policy.json`:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-app-bucket-name/*"
    }
  ]
}
```

Apply policy:
```bash
aws s3api put-bucket-policy \
  --bucket your-app-bucket-name \
  --policy file://s3-policy.json
```

## Step 3: Create CloudFront Distribution

### Using AWS Console
1. Go to CloudFront service
2. Click "Create distribution"
3. **Origin settings**:
   - Origin domain: Select your S3 bucket
   - Origin path: (leave blank)
   - Name: Auto-populated
   - Restrict bucket access: Yes
   - Origin access identity: Create new identity
   - Grant read permissions: Yes, update bucket policy

4. **Default cache behavior**:
   - Viewer protocol policy: Redirect HTTP to HTTPS
   - Allowed HTTP methods: GET, HEAD
   - Cache policy: CachingOptimized
   - Origin request policy: CORS-S3Origin

5. **Settings**:
   - Price class: Use All Edge Locations
   - Alternate domain name: your-domain.com (if using custom domain)
   - Custom SSL certificate: (if using custom domain)
   - Default root object: index.html
   - Error pages:
     - 403 → 200 → /index.html
     - 404 → 200 → /index.html

6. Click "Create distribution"

### Using AWS CLI
Use the provided `cloudfront-config.json`:
```bash
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

## Step 4: Configure Deployment Script

Update `aws-deploy.sh` with your actual values:
```bash
BUCKET_NAME="your-actual-bucket-name"
DISTRIBUTION_ID="your-cloudfront-distribution-id"
PROFILE="default"  # or your AWS profile name
```

Get your CloudFront Distribution ID:
```bash
aws cloudfront list-distributions --query "DistributionList.Items[].{Id:Id,DomainName:DomainName}" --output table
```

## Step 5: Test Deployment

```bash
# Make script executable
chmod +x aws-deploy.sh

# Test deployment
npm run build
./aws-deploy.sh
```

## Step 6: Verify Setup

1. **Check S3**: Visit your bucket URL: `http://your-bucket-name.s3-website-us-east-1.amazonaws.com`
2. **Check CloudFront**: Visit your distribution URL: `https://abcdef12345.cloudfront.net`
3. **Test routes**: Ensure all React routes work (they should all serve index.html)

## Step 7: Custom Domain (Optional)

1. **Route 53**: Create hosted zone for your domain
2. **CloudFront**: Add alternate domain name in distribution settings
3. **SSL Certificate**: Request ACM certificate for your domain
4. **DNS**: Create CNAME/Alias record pointing to CloudFront domain

## Step 8: Environment Configuration

Update your production environment variables:
```bash
# .env.production
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_USERNAME=admin
VITE_ADMIN_PASSWORD_HASH=your-hashed-password
```

## Step 9: CI/CD Setup (Optional)

### GitHub Actions
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      - run: aws s3 sync dist/ s3://${{ secrets.S3_BUCKET }} --delete
      - run: aws cloudfront create-invalidation --distribution-id ${{ secrets.CLOUDFRONT_ID }} --paths "/*"
```

## Troubleshooting

### Common Issues

1. **403 Forbidden**: Check S3 bucket policy and public access settings
2. **404 Errors**: Ensure S3 website hosting is enabled
3. **CORS Issues**: Check CloudFront origin request policy
4. **Route errors**: Verify error page configuration in CloudFront

### Debug Commands
```bash
# Check S3 contents
aws s3 ls s3://your-bucket-name/

# Check bucket policy
aws s3api get-bucket-policy --bucket your-bucket-name

# Check CloudFront distribution
aws cloudfront get-distribution --id YOUR_DISTRIBUTION_ID

# Check build output
ls -la dist/
```

## Security Best Practices

1. **IAM Roles**: Use minimal permissions for deployment user
2. **Environment Variables**: Never commit secrets to version control
3. **Monitoring**: Enable CloudFront access logs
4. **Backups**: Enable S3 versioning for rollbacks
5. **HTTPS**: Always use HTTPS with CloudFront

## Cost Optimization

1. **S3 Storage**: Use S3 Intelligent-Tiering
2. **CloudFront**: Use Price Class 100 (US/Canada/Europe)
3. **Cache**: Optimize cache headers from your application
4. **Compression**: Enable compression in CloudFront

Your React app is now deployed with AWS S3 + CloudFront for global CDN distribution!