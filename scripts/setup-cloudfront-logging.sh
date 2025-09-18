#!/bin/bash

# Setup CloudFront Logging Script
# This script enables CloudFront access logs to help diagnose issues

set -e

# Configuration
DISTRIBUTION_ID="E1N3PC6XPYD02W"
BUCKET_NAME="blog-contents-196342190780"
REGION="us-east-1"

echo "🔍 Setting up CloudFront logging..."

# Create a log bucket if it doesn't exist
LOG_BUCKET="${BUCKET_NAME}-logs"

echo "📦 Creating log bucket: $LOG_BUCKET"
aws s3 mb s3://$LOG_BUCKET --region $REGION 2>/dev/null || echo "Bucket already exists"

# Set bucket policy for CloudFront logging
echo "🔓 Setting up log bucket policy..."
aws s3api put-bucket-policy --bucket $LOG_BUCKET --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [
    {
      \"Sid\": \"AWSCloudFrontLogsDelivery\",
      \"Effect\": \"Allow\",
      \"Principal\": {
        \"Service\": \"cloudfront.amazonaws.com\"
      },
      \"Action\": \"s3:PutObject\",
      \"Resource\": \"arn:aws:s3:::$LOG_BUCKET/*\",
      \"Condition\": {
        \"StringEquals\": {
          \"AWS:SourceArn\": \"arn:aws:cloudfront::$(aws sts get-caller-identity --query Account --output text):distribution/$DISTRIBUTION_ID\"
        }
      }
    }
  ]
}"

echo "✅ CloudFront logging setup complete!"
echo "📝 Logs will be stored in: s3://$LOG_BUCKET"
echo "💡 Note: Logs may take 24-48 hours to appear"
