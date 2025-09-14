#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

PROJECT_NAME="ink-insight"
ENVIRONMENT="prod"
REGION="us-east-1"
CLOUDFRONT_DISTRIBUTION_ID="E1N3PC6XPYD02W"
STACK_NAME="${PROJECT_NAME}-waf-${ENVIRONMENT}"

echo "🛡️  Starting AWS WAF Bot Control deployment..."

# Check if AWS CLI is configured
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS CLI is not configured. Please run 'aws configure' first."
    exit 1
fi

# Get AWS Account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "📋 AWS Account ID: ${AWS_ACCOUNT_ID}"

# Deploy CloudFormation stack
echo "☁️  Deploying WAF CloudFormation stack: ${STACK_NAME}"
aws cloudformation deploy \
  --stack-name "${STACK_NAME}" \
  --template-file "./cloudformation/waf-minimal.yaml" \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides \
    ProjectName="${PROJECT_NAME}" \
    Environment="${ENVIRONMENT}" \
    CloudFrontDistributionId="${CLOUDFRONT_DISTRIBUTION_ID}" \
    RateLimitPerMinute=100 \
    RateLimitPerHour=1000 \
  --region "${REGION}"

# Get WAF Web ACL ARN
WAF_ARN=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='WebACLArn'].OutputValue" \
  --output text \
  --region "${REGION}")

WAF_ID=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='WebACLId'].OutputValue" \
  --output text \
  --region "${REGION}")

echo "✅ WAF Web ACL created successfully!"
echo "🆔 WAF ID: ${WAF_ID}"
echo "🔗 WAF ARN: ${WAF_ARN}"

# Associate WAF with CloudFront Distribution
echo "🔗 Associating WAF with CloudFront Distribution: ${CLOUDFRONT_DISTRIBUTION_ID}"

# Get current CloudFront distribution config
echo "📥 Getting current CloudFront distribution configuration..."
aws cloudfront get-distribution-config --id "${CLOUDFRONT_DISTRIBUTION_ID}" > /tmp/distribution-config.json

# Extract the current config and ETag
ETAG=$(jq -r '.ETag' /tmp/distribution-config.json)
DISTRIBUTION_CONFIG=$(jq '.DistributionConfig' /tmp/distribution-config.json)

# Add WAF Web ACL to the distribution config
echo "⚙️  Adding WAF Web ACL to CloudFront distribution..."
UPDATED_CONFIG=$(echo "${DISTRIBUTION_CONFIG}" | jq --arg wafArn "${WAF_ARN}" '.WebACLId = $wafArn')

# Update the CloudFront distribution
echo "🔄 Updating CloudFront distribution with WAF..."
aws cloudfront update-distribution \
  --id "${CLOUDFRONT_DISTRIBUTION_ID}" \
  --distribution-config "${UPDATED_CONFIG}" \
  --if-match "${ETAG}"

echo "✅ WAF successfully associated with CloudFront distribution!"

# Get dashboard URL
DASHBOARD_URL=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs[?OutputKey=='DashboardURL'].OutputValue" \
  --output text \
  --region "${REGION}")

echo ""
echo "🎉 WAF Bot Control deployment complete!"
echo ""
echo "📊 Monitoring Dashboard: ${DASHBOARD_URL}"
echo "🛡️  WAF Web ACL ID: ${WAF_ID}"
echo "🔗 WAF ARN: ${WAF_ARN}"
echo ""
echo "📋 WAF Features Enabled:"
echo "  ✅ AWS Managed Bot Control"
echo "  ✅ Rate Limiting (100/min, 1000/hour)"
echo "  ✅ Suspicious User Agent Blocking"
echo "  ✅ Attack Pattern Detection"
echo "  ✅ CAPTCHA Challenges"
echo "  ✅ Known Bad IP Blocking"
echo "  ✅ Legitimate Bot Allowlisting"
echo ""
echo "⚠️  Note: CloudFront distribution update may take 15-20 minutes to propagate globally."
echo "📈 Monitor the CloudWatch dashboard for WAF metrics and logs."

# Clean up temporary files
rm -f /tmp/distribution-config.json

echo "🧹 Cleanup complete!"
