import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { config } from 'dotenv';

// Load environment variables from .env file
config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function processHtml() {
  try {
    // Read the index.html file
    const htmlPath = resolve(__dirname, '../index.html');
    let htmlContent = readFileSync(htmlPath, 'utf8');
    
    // Get environment variables
    const gaTrackingId = process.env.VITE_GA_TRACKING_ID || 'G-XXXXXXXXXX';
    const googleSiteVerification = process.env.VITE_GOOGLE_SITE_VERIFICATION || 'your-verification-code';
    
    // Replace placeholders
    htmlContent = htmlContent.replace(/%VITE_GA_TRACKING_ID%/g, gaTrackingId);
    htmlContent = htmlContent.replace(/%VITE_GOOGLE_SITE_VERIFICATION%/g, googleSiteVerification);
    
    // Write the processed file
    writeFileSync(htmlPath, htmlContent);
    
    console.log('HTML file processed successfully with environment variables');
    console.log(`GA Tracking ID: ${gaTrackingId}`);
    console.log(`Google Site Verification: ${googleSiteVerification}`);
    
  } catch (error) {
    console.error('Error processing HTML file:', error);
    process.exit(1);
  }
}

processHtml();