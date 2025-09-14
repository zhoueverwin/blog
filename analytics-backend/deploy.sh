#!/bin/bash

# Analytics Backend Deployment Script
set -e

STACK_NAME="ink-insight-analytics"
ENVIRONMENT="prod"
REGION="us-east-1"
LAMBDA_FUNCTION_NAME="ink-insight-analytics-prod"

echo "🚀 Starting Analytics Backend Deployment..."

# Check if AWS CLI is configured
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS CLI not configured. Please run 'aws configure' first."
    exit 1
fi

# Deploy CloudFormation stack
echo "📦 Deploying CloudFormation stack..."
aws cloudformation deploy \
    --template-file cloudformation/analytics-stack.yaml \
    --stack-name $STACK_NAME \
    --parameter-overrides Environment=$ENVIRONMENT \
    --region $REGION \
    --capabilities CAPABILITY_NAMED_IAM

echo "✅ CloudFormation stack deployed successfully"

# Get the table name from CloudFormation output
TABLE_NAME=$(aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`AnalyticsTableName`].OutputValue' \
    --output text)

echo "📊 DynamoDB table created: $TABLE_NAME"

# Prepare Lambda function
echo "📦 Preparing Lambda function..."
cd lambda
npm install --production

# Create deployment package
zip -r analytics-lambda.zip . -x "*.git*" "*.DS_Store*" "node_modules/.cache/*"

# Update Lambda function code
echo "🔄 Updating Lambda function code..."
aws lambda update-function-code \
    --function-name $LAMBDA_FUNCTION_NAME \
    --zip-file fileb://analytics-lambda.zip \
    --region $REGION

# Update Lambda function configuration
echo "⚙️ Updating Lambda function configuration..."
aws lambda update-function-configuration \
    --function-name $LAMBDA_FUNCTION_NAME \
    --environment Variables="{ANALYTICS_TABLE_NAME=$TABLE_NAME}" \
    --region $REGION

# Get API Gateway URL
API_URL=$(aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`AnalyticsApiUrl`].OutputValue' \
    --output text)

echo "🌐 Analytics API URL: $API_URL"

# Clean up
rm analytics-lambda.zip
cd ..

echo "✅ Analytics backend deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update your frontend .env file with:"
echo "   REACT_APP_ANALYTICS_API=$API_URL"
echo "   REACT_APP_ANALYTICS_ENABLED=true"
echo ""
echo "2. Test the API:"
echo "   curl -X POST $API_URL/analytics \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"event\":\"page_view\",\"url\":\"https://example.com\",\"pathname\":\"/\"}'"
echo ""
echo "3. Deploy your frontend with the new API configuration"
