#!/bin/bash

# WAF Management Script for Ink Insight Blog
# This script provides utilities to monitor and manage the WAF Bot Control setup

PROJECT_NAME="ink-insight"
ENVIRONMENT="prod"
REGION="us-east-1"
STACK_NAME="${PROJECT_NAME}-waf-${ENVIRONMENT}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Function to get WAF information
get_waf_info() {
    print_info "Getting WAF information..."
    
    WAF_ARN=$(aws cloudformation describe-stacks \
        --stack-name "${STACK_NAME}" \
        --query "Stacks[0].Outputs[?OutputKey=='WebACLArn'].OutputValue" \
        --output text \
        --region "${REGION}" 2>/dev/null)
    
    if [ "$WAF_ARN" = "None" ] || [ -z "$WAF_ARN" ]; then
        print_error "WAF stack not found or not deployed. Run ./deploy-waf.sh first."
        exit 1
    fi
    
    WAF_ID=$(echo "$WAF_ARN" | cut -d'/' -f3)
    print_status "WAF ID: $WAF_ID"
    print_status "WAF ARN: $WAF_ARN"
}

# Function to show WAF metrics
show_metrics() {
    get_waf_info
    
    print_info "Fetching WAF metrics for the last 24 hours..."
    
    # Get metrics for the last 24 hours
    END_TIME=$(date -u +"%Y-%m-%dT%H:%M:%S")
    START_TIME=$(date -u -d "24 hours ago" +"%Y-%m-%dT%H:%M:%S")
    
    echo ""
    print_info "📊 WAF Metrics (Last 24 Hours):"
    echo "=================================="
    
    # Allowed requests
    ALLOWED=$(aws cloudwatch get-metric-statistics \
        --namespace AWS/WAFV2 \
        --metric-name AllowedRequests \
        --dimensions Name=WebACL,Value="$WAF_ID" Name=Region,Value=CloudFront \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --period 3600 \
        --statistics Sum \
        --query 'Datapoints[0].Sum' \
        --output text 2>/dev/null || echo "0")
    
    # Blocked requests
    BLOCKED=$(aws cloudwatch get-metric-statistics \
        --namespace AWS/WAFV2 \
        --metric-name BlockedRequests \
        --dimensions Name=WebACL,Value="$WAF_ID" Name=Region,Value=CloudFront \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --period 3600 \
        --statistics Sum \
        --query 'Datapoints[0].Sum' \
        --output text 2>/dev/null || echo "0")
    
    # Counted requests
    COUNTED=$(aws cloudwatch get-metric-statistics \
        --namespace AWS/WAFV2 \
        --metric-name CountedRequests \
        --dimensions Name=WebACL,Value="$WAF_ID" Name=Region,Value=CloudFront \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --period 3600 \
        --statistics Sum \
        --query 'Datapoints[0].Sum' \
        --output text 2>/dev/null || echo "0")
    
    echo "Allowed Requests: $ALLOWED"
    echo "Blocked Requests: $BLOCKED"
    echo "Counted Requests: $COUNTED"
    
    if [ "$BLOCKED" != "0" ] && [ "$BLOCKED" != "None" ]; then
        BLOCK_RATE=$(echo "scale=2; $BLOCKED * 100 / ($ALLOWED + $BLOCKED)" | bc -l 2>/dev/null || echo "0")
        echo "Block Rate: ${BLOCK_RATE}%"
    fi
    
    echo ""
    print_info "📈 Open CloudWatch Dashboard for detailed metrics:"
    DASHBOARD_URL=$(aws cloudformation describe-stacks \
        --stack-name "${STACK_NAME}" \
        --query "Stacks[0].Outputs[?OutputKey=='DashboardURL'].OutputValue" \
        --output text \
        --region "${REGION}")
    echo "$DASHBOARD_URL"
}

# Function to show WAF logs
show_logs() {
    get_waf_info
    
    LOG_GROUP_NAME=$(aws cloudformation describe-stacks \
        --stack-name "${STACK_NAME}" \
        --query "Stacks[0].Outputs[?OutputKey=='LogGroupName'].OutputValue" \
        --output text \
        --region "${REGION}")
    
    print_info "Fetching recent WAF logs..."
    echo ""
    
    # Get logs from the last hour
    START_TIME=$(date -d "1 hour ago" +%s)000
    END_TIME=$(date +%s)000
    
    aws logs filter-log-events \
        --log-group-name "$LOG_GROUP_NAME" \
        --start-time "$START_TIME" \
        --end-time "$END_TIME" \
        --max-items 50 \
        --query 'events[*].[timestamp,message]' \
        --output table 2>/dev/null || print_warning "No logs found or log group not accessible."
}

# Function to update rate limits
update_rate_limits() {
    get_waf_info
    
    echo ""
    print_info "Current rate limits:"
    echo "Per Minute: 100 requests"
    echo "Per Hour: 1000 requests"
    echo ""
    
    read -p "Enter new rate limit per minute (default: 100): " NEW_MINUTE_LIMIT
    read -p "Enter new rate limit per hour (default: 1000): " NEW_HOUR_LIMIT
    
    NEW_MINUTE_LIMIT=${NEW_MINUTE_LIMIT:-100}
    NEW_HOUR_LIMIT=${NEW_HOUR_LIMIT:-1000}
    
    print_info "Updating rate limits..."
    
    aws cloudformation deploy \
        --stack-name "${STACK_NAME}" \
        --template-file "./cloudformation/waf-bot-control-simple.yaml" \
        --capabilities CAPABILITY_IAM \
        --parameter-overrides \
            ProjectName="${PROJECT_NAME}" \
            Environment="${ENVIRONMENT}" \
            CloudFrontDistributionId="E1N3PC6XPYD02W" \
            RateLimitPerMinute="${NEW_MINUTE_LIMIT}" \
            RateLimitPerHour="${NEW_HOUR_LIMIT}" \
        --region "${REGION}"
    
    print_status "Rate limits updated successfully!"
}

# Function to add IP to blocklist
add_blocked_ip() {
    get_waf_info
    
    read -p "Enter IP address to block (e.g., 192.168.1.100): " IP_TO_BLOCK
    
    if [[ $IP_TO_BLOCK =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]]; then
        print_info "Adding IP $IP_TO_BLOCK to blocklist..."
        
        # Get current IP set
        IPSET_ARN=$(aws cloudformation describe-stacks \
            --stack-name "${STACK_NAME}" \
            --query "Stacks[0].Outputs[?OutputKey=='KnownBadIPsSet'].OutputValue" \
            --output text \
            --region "${REGION}")
        
        if [ "$IPSET_ARN" != "None" ] && [ -n "$IPSET_ARN" ]; then
            # Add IP to the set
            aws wafv2 update-ip-set \
                --scope CLOUDFRONT \
                --id "$(echo "$IPSET_ARN" | cut -d'/' -f3)" \
                --name "$(echo "$IPSET_ARN" | cut -d'/' -f4)" \
                --addresses "$IP_TO_BLOCK/32" \
                --region "${REGION}"
            
            print_status "IP $IP_TO_BLOCK added to blocklist!"
        else
            print_error "IP set not found. Please check your WAF configuration."
        fi
    else
        print_error "Invalid IP address format."
    fi
}

# Function to show help
show_help() {
    echo "WAF Management Script for Ink Insight Blog"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  metrics     Show WAF metrics for the last 24 hours"
    echo "  logs        Show recent WAF logs"
    echo "  rate-limits Update rate limiting configuration"
    echo "  block-ip    Add an IP address to the blocklist"
    echo "  info        Show WAF information"
    echo "  help        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 metrics"
    echo "  $0 logs"
    echo "  $0 block-ip"
}

# Main script logic
case "${1:-help}" in
    "metrics")
        show_metrics
        ;;
    "logs")
        show_logs
        ;;
    "rate-limits")
        update_rate_limits
        ;;
    "block-ip")
        add_blocked_ip
        ;;
    "info")
        get_waf_info
        ;;
    "help"|*)
        show_help
        ;;
esac
