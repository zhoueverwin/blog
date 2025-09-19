#!/bin/bash

# Deploy blog-optimized WAF configuration
# This script creates a WAF with blog-friendly rules and associates it with CloudFront

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
STACK_NAME="blog-optimized-waf"
TEMPLATE_FILE="aws-waf/cloudformation/waf-blog-optimized.yaml"
REGION="us-east-1"  # WAF for CloudFront must be in us-east-1

echo -e "${BLUE}🚀 Deploying Blog-Optimized WAF Configuration${NC}"
echo "=================================================="

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if template file exists
if [ ! -f "$TEMPLATE_FILE" ]; then
    echo -e "${RED}❌ Template file not found: $TEMPLATE_FILE${NC}"
    exit 1
fi

# Get CloudFront Distribution ID
echo -e "${YELLOW}🔍 Getting CloudFront Distribution ID...${NC}"
DISTRIBUTION_ID=$(aws cloudfront list-distributions --query 'DistributionList.Items[?Comment==`Blog contents distribution`].Id' --output text)

if [ -z "$DISTRIBUTION_ID" ]; then
    echo -e "${RED}❌ Could not find CloudFront distribution with comment 'Blog contents distribution'${NC}"
    echo "Available distributions:"
    aws cloudfront list-distributions --query 'DistributionList.Items[].{Id:Id,Comment:Comment,Status:Status}' --output table
    exit 1
fi

echo -e "${GREEN}✅ Found CloudFront Distribution: $DISTRIBUTION_ID${NC}"

# Deploy the WAF stack
echo -e "${YELLOW}📦 Deploying WAF CloudFormation stack...${NC}"
aws cloudformation deploy \
    --template-file "$TEMPLATE_FILE" \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --capabilities CAPABILITY_IAM \
    --parameter-overrides CloudFrontDistributionId="$DISTRIBUTION_ID"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ WAF stack deployed successfully${NC}"
else
    echo -e "${RED}❌ Failed to deploy WAF stack${NC}"
    exit 1
fi

# Get the WebACL ID
echo -e "${YELLOW}🔍 Getting WebACL ID...${NC}"
WEBACL_ID=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --query 'Stacks[0].Outputs[?OutputKey==`WebACLId`].OutputValue' \
    --output text)

if [ -z "$WEBACL_ID" ]; then
    echo -e "${RED}❌ Could not get WebACL ID from stack outputs${NC}"
    exit 1
fi

echo -e "${GREEN}✅ WebACL ID: $WEBACL_ID${NC}"

# Get the WebACL ARN
WEBACL_ARN=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --query 'Stacks[0].Outputs[?OutputKey==`WebACLArn`].OutputValue' \
    --output text)

echo -e "${GREEN}✅ WebACL ARN: $WEBACL_ARN${NC}"

# Associate the WebACL with CloudFront distribution
echo -e "${YELLOW}🔗 Associating WebACL with CloudFront distribution...${NC}"

# Get current distribution config
aws cloudfront get-distribution-config --id "$DISTRIBUTION_ID" > /tmp/distribution-config.json

# Extract the ETag and current config
ETAG=$(jq -r '.ETag' /tmp/distribution-config.json)
DISTRIBUTION_CONFIG=$(jq '.DistributionConfig' /tmp/distribution-config.json)

# Update the distribution config to include the WebACL
UPDATED_CONFIG=$(echo "$DISTRIBUTION_CONFIG" | jq --arg webacl "$WEBACL_ARN" '.WebACLId = $webacl')

# Update the distribution
aws cloudfront update-distribution \
    --id "$DISTRIBUTION_ID" \
    --distribution-config "$UPDATED_CONFIG" \
    --if-match "$ETAG" > /tmp/update-response.json

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ WebACL successfully associated with CloudFront distribution${NC}"
    
    # Get the invalidation ID for monitoring
    INVALIDATION_ID=$(jq -r '.Distribution.ETag' /tmp/update-response.json)
    echo -e "${BLUE}📋 Distribution ETag: $INVALIDATION_ID${NC}"
    echo -e "${YELLOW}⏳ CloudFront distribution is updating. This may take 10-15 minutes.${NC}"
    echo -e "${YELLOW}💡 You can monitor the deployment status with: aws cloudfront get-distribution --id $DISTRIBUTION_ID${NC}"
else
    echo -e "${RED}❌ Failed to associate WebACL with CloudFront distribution${NC}"
    exit 1
fi

# Clean up temporary files
rm -f /tmp/distribution-config.json /tmp/update-response.json

echo ""
echo -e "${GREEN}🎉 Blog-Optimized WAF Deployment Complete!${NC}"
echo "=================================================="
echo -e "${BLUE}📊 WAF Configuration:${NC}"
echo "  • Rate Limit: 300 requests/minute, 5000 requests/hour"
echo "  • Blocks: Known malicious tools (sqlmap, nikto, nmap, masscan)"
echo "  • Allows: Search engines and legitimate crawlers"
echo "  • Default: Allow all other traffic"
echo ""
echo -e "${YELLOW}🔍 To test the deployment:${NC}"
echo "  • Wait 10-15 minutes for CloudFront to propagate"
echo "  • Run: ./scripts/monitor-cloudfront.sh"
echo "  • Check your website: https://your-domain.com"
echo ""
echo -e "${BLUE}📈 To monitor WAF metrics:${NC}"
echo "  • CloudWatch Console > WAF > WebACLs > BlogOptimizedWebACL"
