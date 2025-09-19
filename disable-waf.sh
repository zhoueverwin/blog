#!/bin/bash

# Disable WAF by removing WebACL association from CloudFront distribution
# This script removes the WAF association but keeps the WAF stack for future use

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔧 Disabling WAF Service${NC}"
echo "=============================="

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

# Get current distribution config
echo -e "${YELLOW}📋 Getting current distribution configuration...${NC}"
aws cloudfront get-distribution-config --id "$DISTRIBUTION_ID" > /tmp/distribution-config.json

# Extract the ETag and current config
ETAG=$(jq -r '.ETag' /tmp/distribution-config.json)
DISTRIBUTION_CONFIG=$(jq '.DistributionConfig' /tmp/distribution-config.json)

# Check if WAF is currently associated
CURRENT_WAF=$(echo "$DISTRIBUTION_CONFIG" | jq -r '.WebACLId // "None"')

if [ "$CURRENT_WAF" = "None" ] || [ "$CURRENT_WAF" = "null" ]; then
    echo -e "${YELLOW}⚠️  No WAF is currently associated with this distribution${NC}"
    echo -e "${GREEN}✅ WAF is already disabled${NC}"
    rm -f /tmp/distribution-config.json
    exit 0
fi

echo -e "${BLUE}📊 Current WAF: $CURRENT_WAF${NC}"

# Update the distribution config to remove the WebACL
echo -e "${YELLOW}🔧 Removing WAF association...${NC}"
UPDATED_CONFIG=$(echo "$DISTRIBUTION_CONFIG" | jq '.WebACLId = ""')

# Update the distribution
echo -e "${YELLOW}📤 Updating CloudFront distribution...${NC}"
aws cloudfront update-distribution \
    --id "$DISTRIBUTION_ID" \
    --distribution-config "$UPDATED_CONFIG" \
    --if-match "$ETAG" > /tmp/update-response.json

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ WAF successfully disabled on CloudFront distribution${NC}"
    
    # Get the new ETag for monitoring
    NEW_ETAG=$(jq -r '.Distribution.ETag' /tmp/update-response.json)
    echo -e "${BLUE}📋 New Distribution ETag: $NEW_ETAG${NC}"
    echo -e "${YELLOW}⏳ CloudFront distribution is updating. This may take 10-15 minutes.${NC}"
    echo -e "${YELLOW}💡 You can monitor the deployment status with: aws cloudfront get-distribution --id $DISTRIBUTION_ID${NC}"
else
    echo -e "${RED}❌ Failed to disable WAF on CloudFront distribution${NC}"
    exit 1
fi

# Clean up temporary files
rm -f /tmp/distribution-config.json /tmp/update-response.json

echo ""
echo -e "${GREEN}🎉 WAF Service Disabled Successfully!${NC}"
echo "======================================"
echo -e "${BLUE}📊 What was done:${NC}"
echo "  • Removed WebACL association from CloudFront distribution"
echo "  • WAF stack remains deployed for future use"
echo "  • CloudFront is updating to apply changes"
echo ""
echo -e "${YELLOW}🔍 To verify the change:${NC}"
echo "  • Wait 10-15 minutes for CloudFront to propagate"
echo "  • Run: ./scripts/monitor-cloudfront.sh"
echo "  • Check your website: https://your-domain.com"
echo ""
echo -e "${BLUE}🔄 To re-enable WAF in the future:${NC}"
echo "  • Run: ./deploy-blog-waf.sh"
echo "  • The WAF stack is still deployed and ready to use"
