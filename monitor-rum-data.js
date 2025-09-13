// Monitor RUM data collection
import RealCloudFrontRumService from './src/services/realCloudFrontRumService.js';

let checkCount = 0;
const maxChecks = 10; // Check for 20 minutes (10 * 2 minutes)

async function checkRumData() {
  checkCount++;
  console.log(`\n🔍 Check ${checkCount}/${maxChecks} - ${new Date().toLocaleTimeString()}`);
  
  try {
    const rumData = await RealCloudFrontRumService.getRealRumData('1h');
    
    if (rumData.data && rumData.data.realtime && rumData.data.realtime.length > 0) {
      console.log('🎉 SUCCESS! RUM data is now being collected!');
      console.log(`📊 Found ${rumData.data.realtime.length} real-time events`);
      console.log(`📈 Total sessions: ${rumData.data.totalSessions || 0}`);
      console.log(`🌍 Geographic data: ${rumData.data.geographic?.length || 0} countries`);
      console.log(`📱 Device data: ${rumData.data.devices?.length || 0} device types`);
      console.log(`🌐 Browser data: ${rumData.data.browsers?.length || 0} browser types`);
      
      // Show sample events
      if (rumData.data.realtime.length > 0) {
        console.log('\n📋 Sample events:');
        rumData.data.realtime.slice(0, 3).forEach((event, index) => {
          console.log(`  ${index + 1}. ${event.page} - ${event.country} - ${event.browser} - ${event.device}`);
        });
      }
      
      console.log('\n✅ Your dashboard should now show "Live CloudFront RUM Data" instead of sample data!');
      process.exit(0);
    } else {
      console.log('⏳ No RUM data yet...');
      console.log(`   Status: ${rumData.fallback ? 'Using fallback data' : 'Waiting for real data'}`);
      
      if (checkCount < maxChecks) {
        console.log(`   Next check in 2 minutes...`);
        setTimeout(checkRumData, 120000); // 2 minutes
      } else {
        console.log('\n⏰ Timeout reached. RUM data may take longer to appear.');
        console.log('💡 This is normal - RUM data can take 15-30 minutes to appear.');
        console.log('🔄 You can manually check later with: node test-analytics-integration.js');
        process.exit(0);
      }
    }
  } catch (error) {
    console.error('❌ Error checking RUM data:', error.message);
    if (checkCount < maxChecks) {
      setTimeout(checkRumData, 120000);
    } else {
      process.exit(1);
    }
  }
}

console.log('🚀 Starting RUM data monitoring...');
console.log('📝 This will check every 2 minutes for up to 20 minutes');
console.log('⏰ RUM data typically appears within 15-30 minutes of traffic');
checkRumData();
