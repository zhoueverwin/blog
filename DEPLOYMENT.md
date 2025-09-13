# Deployment Guide: AWS CloudFront + S3 + Supabase

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CloudFront    │    │      S3         │    │    Supabase     │
│    (CDN)        │◄──►│  (Static Host)  │    │  (Backend)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        ▼                       │                       │
┌─────────────────┐             │                       │
│   End Users     │─────────────┼───────────────────────┘
└─────────────────┘             │
                                ▼
                      ┌─────────────────┐
                      │   React App     │
                      │   (Frontend)    │
                      └─────────────────┘
```

## Setup Instructions

### 1. AWS Setup

#### Create S3 Bucket
```bash
aws s3 mb s3://your-app-bucket-name --region us-east-1
aws s3 website s3://your-app-bucket-name --index-document index.html --error-document index.html
```

#### Configure Bucket Policy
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
aws s3api put-bucket-policy --bucket your-app-bucket-name --policy file://s3-policy.json
```

#### Create CloudFront Distribution
Use the `cloudfront-config.json` file or create via AWS Console.

### 2. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Get your project URL and anon key from Settings > API
3. Update environment variables:
   - Copy `.env.production` to `.env` for local testing
   - Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### 3. Google OAuth Setup

1. Go to Google Cloud Console
2. Create OAuth 2.0 credentials
3. Add your production domain to authorized redirect URIs
4. Update `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_REDIRECT_URI`

### 4. Deployment

#### Manual Deployment
```bash
# Build and deploy to production
npm run deploy:prod

# Build and deploy to staging
npm run deploy:staging
```

#### Configure AWS CLI
```bash
# Set up AWS credentials
aws configure

# Or use named profiles
aws configure --profile staging
```

Update `aws-deploy.sh` with your actual bucket name and CloudFront distribution ID.

### 5. Environment Variables

#### Production (.env.production)
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_GOOGLE_REDIRECT_URI=https://your-domain.com
```

#### Development (.env)
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173
```

### 6. CI/CD (Optional)

For GitHub Actions, create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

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

### 7. Testing

1. Build locally: `npm run build`
2. Test production build: `npm run preview`
3. Verify environment variables are correctly set
4. Test Supabase connection
5. Test Google OAuth flow

### 8. Monitoring

- CloudFront access logs
- S3 bucket metrics
- Supabase dashboard for API usage
- Google Analytics for user tracking

### 9. Security Considerations

- Keep Supabase anon key secure
- Use appropriate CORS settings in Supabase
- Regularly rotate credentials
- Monitor CloudFront and S3 access patterns
- Enable S3 bucket versioning for rollbacks

### 10. Troubleshooting

#### Common Issues

1. **CORS errors**: Check Supabase CORS settings
2. **404 errors**: Ensure S3 website configuration
3. **Environment variables**: Verify they're set correctly
4. **CloudFront cache**: Invalidate cache after deployments

#### Debug Commands
```bash
# Check S3 contents
aws s3 ls s3://your-bucket-name/

# Check CloudFront distribution
aws cloudfront get-distribution --id YOUR_DISTRIBUTION_ID

# Check build output
ls -la dist/
```