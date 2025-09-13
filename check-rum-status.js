// Check RUM data status and provide dashboard data
import RealCloudFrontRumService from './src/services/realCloudFrontRumService.js';
import CloudFrontMetricsService from './src/services/cloudfrontMetricsService.js';

async function checkRumStatus() {
  console.log('🔍 Checking RUM and CloudFront data status...\n');

  try {
    // Check CloudFront metrics
    console.log('📊 CloudFront Metrics:');
    const cloudFrontData = await CloudFrontMetricsService.getCloudFrontMetrics('24h');
    console.log(`   Total Requests: ${cloudFrontData.data?.totalRequests || 0}`);
    console.log(`   Cache Hit Rate: ${((cloudFrontData.data?.cacheHitRate || 0) * 100).toFixed(1)}%`);
    console.log(`   Error Rate: ${((cloudFrontData.data?.errorRate4xx || 0) + (cloudFrontData.data?.errorRate5xx || 0)).toFixed(2)}%`);
    console.log(`   Data Source: ${cloudFrontData.source}\n`);

    // Check RUM data
    console.log('📱 CloudWatch RUM Data:');
    const rumData = await RealCloudFrontRumService.getRealRumData('24h');
    console.log(`   Success: ${rumData.success}`);
    console.log(`   Has Data: ${rumData.data && Object.keys(rumData.data).length > 0}`);
    console.log(`   Fallback: ${rumData.fallback || false}`);
    console.log(`   Source: ${rumData.fallback ? 'mock' : 'cloudwatch-rum'}`);
    
    if (rumData.data && rumData.data.realtime && rumData.data.realtime.length > 0) {
      console.log(`   Real-time Events: ${rumData.data.realtime.length}`);
      console.log(`   Total Sessions: ${rumData.data.totalSessions || 0}`);
      console.log(`   Geographic Data: ${rumData.data.geographic?.length || 0} countries`);
      console.log(`   Device Types: ${rumData.data.devices?.length || 0}`);
      console.log(`   Browser Types: ${rumData.data.browsers?.length || 0}`);
      
      console.log('\n📋 Sample Events:');
      rumData.data.realtime.slice(0, 3).forEach((event, index) => {
        console.log(`   ${index + 1}. ${event.page} - ${event.country} - ${event.browser} - ${event.device}`);
      });
    } else {
      console.log('   No RUM events found yet');
    }

    console.log('\n🎯 Dashboard Status:');
    if (rumData.data && rumData.data.realtime && rumData.data.realtime.length > 0) {
      console.log('   ✅ Dashboard should show "Live CloudFront RUM Data"');
      console.log('   ✅ Real page view data is available');
    } else {
      console.log('   ⏳ Dashboard will show "Sample Data (RUM not active)"');
      console.log('   ⏳ Waiting for real RUM data to appear');
    }

    console.log('\n💡 Next Steps:');
    if (cloudFrontData.data?.totalRequests > 0) {
      console.log('   ✅ CloudFront is receiving traffic');
    } else {
      console.log('   ⚠️  CloudFront shows 0 requests - may need more time for metrics to appear');
    }

    if (rumData.data && rumData.data.realtime && rumData.data.realtime.length > 0) {
      console.log('   ✅ RUM data is flowing - dashboard should update automatically');
    } else {
      console.log('   ⏳ RUM data not yet available - this is normal for new setups');
      console.log('   🔄 Try generating more traffic: node generate-test-traffic.js');
      console.log('   ⏰ Wait 15-30 minutes for data to appear');
    }

  } catch (error) {
    console.error('❌ Error checking status:', error.message);
  }
}

checkRumStatus().catch(console.error);
