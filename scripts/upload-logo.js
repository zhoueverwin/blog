#!/usr/bin/env node

/**
 * Upload logo to Supabase storage and get public URL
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
    
    // Upload to Supabase storage
    const fileName = `logo-${Date.now()}.png`;
    const { data, error } = await supabase.storage
      .from('images')
      .upload(fileName, logoBuffer, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) {
      console.error('❌ Upload error:', error);
      return;
    }
    
    console.log('✅ Logo uploaded successfully!');
    console.log('📁 File path:', data.path);
    
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('images')
      .getPublicUrl(fileName);
    
    console.log('🌐 Public URL:', publicUrl);
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Copy the public URL above');
    console.log('2. Update the favicon link in index.html');
    console.log('3. Deploy your changes');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

uploadLogo();
