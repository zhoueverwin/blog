# CloudFront Analytics Setup Guide

## Overview
This guide sets up comprehensive analytics using both CloudFront operational metrics and CloudWatch RUM for user experience data.

## ✅ Step 1: CloudWatch RUM App Monitor (COMPLETED)

The CloudWatch RUM app monitor has been created using AWS CLI:

```bash
aws rum create-app-monitor --name "ink-insight-rum" --domain "zhoueverwin.com" --app-monitor-configuration '{"AllowCookies":true,"EnableXRay":false,"SessionSampleRate":1.0,"Telemetries":["errors","performance","http"]}' --cw-log-enabled --region us-east-1
```

**App Monitor Details:**
- **Name**: `ink-insight-rum`
- **ID**: `0f55c809-e71c-42da-8206-388adf4c1ad5`
- **Domain**: `zhoueverwin.com`
- **Region**: `us-east-1`
- **Status**: `CREATED` (ready to collect data)

## ✅ Step 2: Analytics Services Setup (COMPLETED)

Both analytics services have been configured:

1. **CloudFront Metrics Service** - Direct CloudFront distribution metrics
2. **CloudWatch RUM Service** - User experience and client-side data
3. **index.html** - RUM script added (lines 40-44)
4. **Dashboard** - Hybrid approach using both data sources

## Step 3: Deploy and Test

1. **Deploy your website** with the RUM script
2. **Generate test traffic** using the provided script:
   ```bash
   node generate-test-traffic.js
   ```
3. **Test analytics integration**:
   ```bash
   node test-analytics-integration.js
   ```
4. **Wait 15-30 minutes** for data to appear in both services
5. **Check your dashboard** - it will show CloudFront metrics + RUM data

## Step 4: Verify Data Collection

1. **Check CloudWatch RUM Console**
   - Go to: https://console.aws.amazon.com/rum/home
   - Click on your app monitor
   - You should see real-time data appearing

2. **Check Your Dashboard**
   - The data source indicator should show "Live CloudFront RUM Data"
   - Real page view metrics should be displayed

## Troubleshooting

### No Data After 30 Minutes
- Verify the RUM script is correctly placed in your HTML
- Check browser console for JavaScript errors
- Ensure your domain matches exactly what you configured
- Generate more traffic by visiting different pages

### Still Showing Sample Data
- Check that your App Monitor ID is correctly configured
- Verify AWS credentials have RUM permissions
- Check CloudWatch RUM console for any errors

### Permission Issues
- Ensure your AWS credentials have these permissions:
  - `rum:GetAppMonitorData`
  - `rum:GetAppMonitor`
  - `rum:ListAppMonitors`

## Expected Timeline
- **Setup**: 5-10 minutes
- **First Data**: 15-30 minutes after deployment
- **Full Analytics**: 1-2 hours for comprehensive data

## Next Steps
Once RUM is active, your dashboard will automatically show:
- Real page view counts
- User geographic distribution
- Performance metrics
- Device and browser analytics
- Real-time visitor activity

The dashboard is already configured to display this data - you just need to activate the data collection!
