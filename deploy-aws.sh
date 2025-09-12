#!/bin/bash

# AWS Deployment Script
set -e

# Configuration
BUCKET_NAME="blog-contents-196342190780"
REGION="us-east-1"

echo "🚀 Starting AWS deployment..."

# Build the application with SEO optimization
echo "📦 Building application with SEO..."
npm run build:seo

# Verify S3 bucket exists
echo "🪣 Using existing S3 bucket: $BUCKET_NAME"

# Configure bucket for static website hosting
echo "🌐 Configuring static website hosting..."
aws s3 website s3://$BUCKET_NAME --index-document index.html --error-document index.html

# Set bucket policy for public read access
echo "🔓 Setting bucket policy..."
aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"PublicReadGetObject\",\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET_NAME/*\"}]}"

# Upload files to S3
echo "📤 Uploading files to S3..."
aws s3 sync dist/ s3://$BUCKET_NAME --delete

# Get website URL
WEBSITE_URL="http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"

# Invalidate CloudFront cache for immediate updates
echo "🔄 Invalidating CloudFront cache..."
CLOUDFRONT_DISTRIBUTION_ID="E1N3PC6XPYD02W"
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
  --paths "/*"

echo "✅ Deployment complete!"
echo "🌍 Your website is available at: $WEBSITE_URL"
echo "🌐 CloudFront URLs:"
echo "   - https://zhoueverwin.com (apex domain)"
echo "   - https://www.zhoueverwin.com (www subdomain)"
echo ""
echo "📝 CloudFront cache invalidation initiated:"
echo "- The update may take 5-15 minutes to propagate globally"
echo "- You can check status with: aws cloudfront get-invalidation --distribution-id $CLOUDFRONT_DISTRIBUTION_ID --id <invalidation-id>"