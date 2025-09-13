// Test script to verify both CloudFront metrics and CloudWatch RUM integration
import CloudFrontMetricsService from './src/services/cloudfrontMetricsService.js';
import RealCloudFrontRumService from './src/services/realCloudFrontRumService.js';

async function testAnalyticsIntegration() {
  console.log('🧪 Testing Complete Analytics Integration...\n');

  try {
    // Test CloudFront Metrics
    console.log('📊 Testing CloudFront Metrics...');
    const cloudFrontResult = await CloudFrontMetricsService.getCloudFrontMetrics('24h');
    console.log('✅ CloudFront Metrics:', {
      success: cloudFrontResult.success,
      totalRequests: cloudFrontResult.data?.totalRequests || 0,
      cacheHitRate: cloudFrontResult.data?.cacheHitRate || 0,
      errorRate4xx: cloudFrontResult.data?.errorRate4xx || 0,
      errorRate5xx: cloudFrontResult.data?.errorRate5xx || 0,
      source: cloudFrontResult.source
    });

    // Test CloudWatch RUM
    console.log('\n📱 Testing CloudWatch RUM...');
    const rumResult = await RealCloudFrontRumService.getRealRumData('24h');
    console.log('✅ CloudWatch RUM:', {
      success: rumResult.success,
      hasData: rumResult.data ? Object.keys(rumResult.data).length > 0 : false,
      fallback: rumResult.fallback || false,
      source: rumResult.fallback ? 'mock' : 'cloudwatch-rum'
    });

    // Test individual RUM methods
    console.log('\n🔍 Testing RUM Methods...');
    const [pageViews, realtime, geographic, performance] = await Promise.all([
      RealCloudFrontRumService.getPageViews('24h'),
      RealCloudFrontRumService.getRealtimeViews(5),
      RealCloudFrontRumService.getGeographicData(),
      RealCloudFrontRumService.getPerformanceMetrics()
    ]);

    console.log('📄 Page Views:', pageViews.success ? '✅' : '❌');
    console.log('⏱️  Realtime:', realtime.success ? '✅' : '❌');
    console.log('🌍 Geographic:', geographic.success ? '✅' : '❌');
    console.log('⚡ Performance:', performance.success ? '✅' : '❌');

    console.log('\n📈 Summary:');
    console.log(`CloudFront Distribution: E1N3PC6XPYD02W`);
    console.log(`CloudWatch RUM Monitor: 0f55c809-e71c-42da-8206-388adf4c1ad5`);
    console.log(`Data Sources: CloudFront Metrics + CloudWatch RUM`);
    console.log(`Status: ${cloudFrontResult.success && rumResult.success ? '✅ Ready' : '⚠️  Partial'}`);

    if (cloudFrontResult.data?.totalRequests === 0) {
      console.log('\n💡 Note: CloudFront metrics show 0 requests. This could mean:');
      console.log('   - No recent traffic to your CloudFront distribution');
      console.log('   - Metrics take time to appear (up to 15 minutes)');
      console.log('   - Distribution might not be receiving traffic');
    }

    if (rumResult.fallback) {
      console.log('\n💡 Note: CloudWatch RUM is using fallback data. This means:');
      console.log('   - RUM JavaScript snippet might not be active on your website');
      console.log('   - No real user sessions have been recorded yet');
      console.log('   - Check that the RUM script is properly deployed');
    }

  } catch (error) {
    console.error('❌ Error testing analytics integration:', error.message);
  }
}

// Run the test
testAnalyticsIntegration().catch(console.error);
