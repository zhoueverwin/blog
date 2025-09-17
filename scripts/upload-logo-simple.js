#!/usr/bin/env node

/**
 * Upload logo to existing Supabase storage bucket
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { config } from 'dotenv';

// Load environment variables
config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function uploadLogo() {
  try {
    console.log('🚀 Uploading logo to Supabase storage...');
    
    // Read the logo file
    const logoBuffer = readFileSync('public/logo.png');
    
    // Try different bucket names
    const buckets = ['images', 'public', 'assets', 'uploads'];
    let uploaded = false;
    let publicUrl = '';
    
    for (const bucketName of buckets) {
      try {
        console.log(`📤 Trying bucket: ${bucketName}`);
        
        // Upload to Supabase storage
        const fileName = `logo-${Date.now()}.png`;
        const { data, error } = await supabase.storage
          .from(bucketName)
          .upload(fileName, logoBuffer, {
            contentType: 'image/png',
            cacheControl: '3600',
            upsert: false
          });
        
        if (error) {
          console.log(`❌ Bucket ${bucketName} failed:`, error.message);
          continue;
        }
        
        console.log(`✅ Logo uploaded successfully to bucket: ${bucketName}`);
        console.log('📁 File path:', data.path);
        
        // Get public URL
        const { data: { publicUrl: url } } = supabase.storage
          .from(bucketName)
          .getPublicUrl(fileName);
        
        publicUrl = url;
        uploaded = true;
        break;
        
      } catch (err) {
        console.log(`❌ Bucket ${bucketName} error:`, err.message);
        continue;
      }
    }
    
    if (!uploaded) {
      console.log('❌ Could not upload to any bucket. Using local file instead.');
      console.log('🌐 Local URL: /logo.png');
      return '/logo.png';
    }
    
    console.log('🌐 Public URL:', publicUrl);
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Copy the public URL above');
    console.log('2. Update the favicon link in index.html');
    console.log('3. Deploy your changes');
    
    return publicUrl;
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('🌐 Falling back to local file: /logo.png');
    return '/logo.png';
  }
}

uploadLogo();
