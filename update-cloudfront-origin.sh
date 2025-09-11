#!/bin/bash

# Update CloudFront distribution to use S3 website endpoint
set -e

DISTRIBUTION_ID="E1N3PC6XPYD02W"
BUCKET_NAME="blog-contents-196342190780"
REGION="us-east-1"

echo "🔄 Updating CloudFront distribution $DISTRIBUTION_ID to use S3 website endpoint..."

# Get current distribution config
CONFIG=$(aws cloudfront get-distribution-config --id $DISTRIBUTION_ID)
ETAG=$(echo "$CONFIG" | jq -r '.ETag')
CONFIG_JSON=$(echo "$CONFIG" | jq -r '.DistributionConfig')

# Update to use custom origin (S3 website endpoint)
UPDATED_CONFIG=$(echo "$CONFIG_JSON" | jq --arg domain "$BUCKET_NAME.s3-website-$REGION.amazonaws.com" '
  .Origins.Items[0].DomainName = $domain |
  del(.Origins.Items[0].S3OriginConfig) |
  .Origins.Items[0].CustomOriginConfig = {
    "HTTPPort": 80,
    "HTTPSPort": 443,
    "OriginProtocolPolicy": "http-only",
    "OriginSslProtocols": {
      "Quantity": 1,
      "Items": ["TLSv1.2"]
    },
    "OriginReadTimeout": 30,
    "OriginKeepaliveTimeout": 5
  }
')

# Update the distribution
aws cloudfront update-distribution \
  --id $DISTRIBUTION_ID \
  --if-match $ETAG \
  --distribution-config "$UPDATED_CONFIG"

echo "✅ CloudFront distribution update initiated!"
echo "📋 The distribution will take some time to deploy. You can check status with:"
echo "   aws cloudfront get-distribution --id $DISTRIBUTION_ID"