#!/bin/bash

# Script to check CloudWatch RUM data
APP_MONITOR_ID="0f55c809-e71c-42da-8206-388adf4c1ad5"
REGION="us-east-1"

echo "🔍 Checking CloudWatch RUM data..."
echo "App Monitor: $APP_MONITOR_ID"
echo "Region: $REGION"
echo ""

# Get current timestamp and 1 hour ago
NOW=$(date +%s)000
ONE_HOUR_AGO=$((NOW - 3600000))

echo "📊 Fetching RUM events from last hour..."

aws rum get-app-monitor-data \
  --name "$APP_MONITOR_ID" \
  --time-range "After=$ONE_HOUR_AGO,Before=$NOW" \
  --region "$REGION" \
  --query 'Events[0:5]' \
  --output table

echo ""
echo "📈 Event count:"
aws rum get-app-monitor-data \
  --name "$APP_MONITOR_ID" \
  --time-range "After=$ONE_HOUR_AGO,Before=$NOW" \
  --region "$REGION" \
  --query 'length(Events)' \
  --output text

echo ""
echo "✅ Check complete!"
