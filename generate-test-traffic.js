// Script to generate test traffic for CloudWatch RUM
import fetch from 'node-fetch';

const WEBSITE_URL = 'https://zhoueverwin.com'; // Replace with your actual domain
const PAGES = ['/', '/blog', '/about', '/bookreviews', '/podcasts', '/videos'];

async function generateTestTraffic() {
  console.log('🚀 Generating test traffic for CloudWatch RUM...\n');
  
  for (let i = 0; i < 10; i++) {
    const page = PAGES[Math.floor(Math.random() * PAGES.length)];
    const url = `${WEBSITE_URL}${page}`;
    
    try {
      console.log(`📡 Request ${i + 1}: ${url}`);
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (response.ok) {
        console.log(`   ✅ Status: ${response.status}`);
      } else {
        console.log(`   ⚠️  Status: ${response.status}`);
      }
      
      // Wait 2-5 seconds between requests
      const delay = Math.random() * 3000 + 2000;
      await new Promise(resolve => setTimeout(resolve, delay));
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }
  
  console.log('\n✅ Test traffic generation complete!');
  console.log('⏰ Wait 5-10 minutes, then check your RUM dashboard for data.');
}

generateTestTraffic().catch(console.error);
