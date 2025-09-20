#!/usr/bin/env node

// Validation script to ensure proper image handling
// 1. Checks build output for base64 images (should be avoided)
// 2. Validates Supabase storage URLs are properly configured

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

function validateImageHandling() {
  console.log('🔍 Validating image handling configuration...');
  
  // Check 1: Base64 images in build output
  checkForBase64Images();
  
  // Check 2: Supabase configuration
  validateSupabaseConfig();
}

function checkForBase64Images() {
  console.log('\n📋 Check 1: Base64 images in build output...');
  
  const distDir = './dist';
  let base64Found = false;
  
  try {
    // Check if dist directory exists
    if (!statSync(distDir).isDirectory()) {
      console.log('ℹ️  No dist directory found, skipping build validation');
      return;
    }
    
    // Recursively search for HTML, CSS, and JS files
    const files = findFiles(distDir, ['.html', '.css', '.js']);
    
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      
      // Check for base64 data URLs
      if (content.includes('data:image/') && content.includes('base64')) {
        console.warn(`⚠️  Found base64 image in: ${file}`);
        base64Found = true;
        
        // Extract a snippet around the base64 data
        const lines = content.split('\n');
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes('data:image/') && lines[i].includes('base64')) {
            console.warn(`   Line ${i + 1}: ${lines[i].trim().substring(0, 100)}...`);
          }
        }
      }
    }
    
    if (!base64Found) {
      console.log('✅ No base64 images found in build output');
    } else {
      console.log('\n💡 Recommendation: All images should be uploaded to Supabase storage');
      console.log('   and referenced via URLs, not stored as base64 in the build');
    }
    
  } catch (error) {
    console.log('ℹ️  Could not validate build output:', error.message);
  }
}

function validateSupabaseConfig() {
  console.log('\n📋 Check 2: Supabase storage configuration...');
  
  try {
    // Check environment variables
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl) {
      console.warn('⚠️  VITE_SUPABASE_URL environment variable not set');
    } else {
      console.log('✅ VITE_SUPABASE_URL is configured');
    }
    
    if (!supabaseKey) {
      console.warn('⚠️  VITE_SUPABASE_ANON_KEY environment variable not set');
    } else {
      console.log('✅ VITE_SUPABASE_ANON_KEY is configured');
    }
    
    // Check if build files reference Supabase storage
    const distDir = './dist';
    if (statSync(distDir).isDirectory()) {
      const files = findFiles(distDir, ['.html', '.css', '.js']);
      let supabaseRefs = 0;
      
      for (const file of files) {
        const content = readFileSync(file, 'utf8');
        if (content.includes('supabase') || content.includes('storage')) {
          supabaseRefs++;
        }
      }
      
      if (supabaseRefs > 0) {
        console.log(`✅ Found ${supabaseRefs} files referencing Supabase/storage`);
      } else {
        console.log('ℹ️  No explicit Supabase storage references found in build');
      }
    }
    
  } catch (error) {
    console.log('ℹ️  Could not validate Supabase config:', error.message);
  }
}

function findFiles(dir, extensions) {
  let results = [];
  const items = readdirSync(dir, { withFileTypes: true });
  
  for (const item of items) {
    const fullPath = join(dir, item.name);
    
    if (item.isDirectory()) {
      results = results.concat(findFiles(fullPath, extensions));
    } else if (extensions.some(ext => item.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  
  return results;
}

// Run validation
validateImageHandling();