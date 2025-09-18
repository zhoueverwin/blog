#!/bin/bash

# CloudFront Health Monitor Script
# This script monitors CloudFront distribution health and alerts on issues

set -e

# Configuration
DISTRIBUTION_ID="E1N3PC6XPYD02W"
DOMAIN="https://zhoueverwin.com"
S3_WEBSITE="http://blog-contents-196342190780.s3-website-us-east-1.amazonaws.com"
LOG_FILE="cloudfront-health.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to log with timestamp
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Function to check HTTP status
check_status() {
    local url=$1
    local name=$2
    
    local status=$(curl -s -o /dev/null -w "%{http_code}" "$url" --max-time 10 \
        -H "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")
    echo "$status"
}

# Function to check CloudFront distribution status
check_cloudfront_status() {
    local status=$(aws cloudfront get-distribution --id "$DISTRIBUTION_ID" --query 'Distribution.Status' --output text 2>/dev/null)
    echo "$status"
}

# Main monitoring function
monitor_health() {
    log "🔍 Starting CloudFront health check..."
    
    # Check CloudFront distribution status
    local cf_status=$(check_cloudfront_status)
    if [ "$cf_status" = "Deployed" ]; then
        log "✅ CloudFront distribution status: $cf_status"
    else
        log "❌ CloudFront distribution status: $cf_status"
        return 1
    fi
    
    # Check S3 website
    local s3_status=$(check_status "$S3_WEBSITE" "S3 Website")
    if [ "$s3_status" = "200" ]; then
        log "✅ S3 website status: $s3_status"
    else
        log "❌ S3 website status: $s3_status"
        return 1
    fi
    
    # Check CloudFront domain
    local cf_domain_status=$(check_status "$DOMAIN" "CloudFront Domain")
    if [ "$cf_domain_status" = "200" ]; then
        log "✅ CloudFront domain status: $cf_domain_status"
    else
        log "❌ CloudFront domain status: $cf_domain_status"
        
        # If CloudFront is down but S3 is up, suggest using S3
        if [ "$s3_status" = "200" ]; then
            log "💡 Suggestion: Use S3 website URL temporarily: $S3_WEBSITE"
        fi
        
        return 1
    fi
    
    log "🎉 All systems healthy!"
    return 0
}

# Function to create invalidation if needed
create_invalidation() {
    log "🔄 Creating CloudFront cache invalidation..."
    aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" "/index.html" > /dev/null
    log "✅ Cache invalidation created"
}

# Function to show recent logs
show_recent_logs() {
    echo -e "${YELLOW}📋 Recent CloudFront Health Logs:${NC}"
    if [ -f "$LOG_FILE" ]; then
        tail -20 "$LOG_FILE"
    else
        echo "No logs found"
    fi
}

# Main script logic
case "${1:-monitor}" in
    "monitor")
        monitor_health
        ;;
    "invalidate")
        create_invalidation
        ;;
    "logs")
        show_recent_logs
        ;;
    "help")
        echo "Usage: $0 [monitor|invalidate|logs|help]"
        echo "  monitor   - Check CloudFront health (default)"
        echo "  invalidate - Create cache invalidation"
        echo "  logs      - Show recent health logs"
        echo "  help      - Show this help"
        ;;
    *)
        echo "Unknown command: $1"
        echo "Use '$0 help' for usage information"
        exit 1
        ;;
esac
