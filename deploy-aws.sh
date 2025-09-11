#!/bin/bash

# AWS Deployment Script
set -e

# Configuration
BUCKET_NAME="your-unique-bucket-name-$(date +%s)"
REGION="us-east-1"

echo "🚀 Starting AWS deployment..."

# Build the application
echo "📦 Building application..."
npm run build

# Create S3 bucket
echo "🪣 Creating S3 bucket: $BUCKET_NAME"
aws s3 mb s3://$BUCKET_NAME --region $REGION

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

echo "✅ Deployment complete!"
echo "🌍 Your website is available at: $WEBSITE_URL"
echo ""
echo "📝 Next steps:"
echo "1. Visit the URL above to test your site"
echo "2. Consider setting up CloudFront for better performance"
echo "3. Configure a custom domain if needed"