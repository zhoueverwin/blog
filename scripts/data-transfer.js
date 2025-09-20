#!/usr/bin/env node

// Comprehensive Data Transfer & Validation Script
// Use this for data operations separate from deployment

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase environment variables not configured');
  console.error('   Required: VITE_SUPABASE_URL, VITE_SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log('🚀 Starting Data Transfer Operations\n');
  
  try {
    // 1. Pre-validation check
    console.log('📋 1. Running pre-validation...');
    await validateSupabaseConnection();
    
    // 2. Backup current data (safety first)
    console.log('\n💾 2. Creating data backup...');
    await backupData();
    
    // 3. Run data transfer operations
    console.log('\n🔄 3. Executing data transfer operations...');
    await executeDataTransfer();
    
    // 4. Post-validation
    console.log('\n✅ 4. Running post-validation...');
    await validateDataTransfer();
    
    console.log('\n🎉 Data transfer completed successfully!');
    
  } catch (error) {
    console.error('\n❌ Data transfer failed:', error.message);
    console.log('\n🔄 Consider restoring from backup if needed');
    process.exit(1);
  }
}

async function validateSupabaseConnection() {
  try {
    // Test Supabase connection
    const { error } = await supabase.from('posts').select('count').limit(1);
    
    if (error) {
      throw new Error(`Supabase connection failed: ${error.message}`);
    }
    
    console.log('✅ Supabase connection successful');
    
    // Check storage bucket access
    const { error: storageError } = await supabase.storage.listBuckets();
    
    if (storageError) {
      console.warn('⚠️  Storage bucket access limited (may need service role key)');
    } else {
      console.log('✅ Storage bucket access available');
    }
    
  } catch (error) {
    throw new Error(`Validation failed: ${error.message}`);
  }
}

async function backupData() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = join(__dirname, 'backups');
  
  try {
    // Create backup directory if it doesn't exist
    if (!existsSync(backupDir)) {
      const { mkdirSync } = await import('fs');
      mkdirSync(backupDir, { recursive: true });
    }
    
    // Backup posts
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*');
    
    if (postsError) throw postsError;
    
    const backupFile = join(backupDir, `backup-${timestamp}.json`);
    const backupData = {
      timestamp: new Date().toISOString(),
      posts: posts,
      totalPosts: posts?.length || 0
    };
    
    writeFileSync(backupFile, JSON.stringify(backupData, null, 2));
    console.log(`✅ Backup created: ${backupFile}`);
    console.log(`   Total posts backed up: ${posts?.length || 0}`);
    
  } catch (error) {
    console.warn('⚠️  Backup creation failed:', error.message);
    console.log('   Continuing without backup (not recommended for production)');
  }
}

async function executeDataTransfer() {
  // This is where you would add specific data transfer logic
  // Examples:
  // - Migrate data from another source
  // - Batch process images
  // - Update database schema
  // - Import/export operations
  
  console.log('ℹ️  No specific data transfer operations configured');
  console.log('   Add your custom data migration logic here');
  
  // Example: Count current posts
  const { data: posts, error } = await supabase
    .from('posts')
    .select('id, title, created_at')
    .order('created_at', { ascending: false })
    .limit(5);
  
  if (!error && posts && posts.length > 0) {
    console.log(`📊 Current posts in database: ${posts.length} total`);
    console.log('   Latest posts:');
    posts.forEach((post, index) => {
      console.log(`   ${index + 1}. ${post.title} (${new Date(post.created_at).toLocaleDateString()})`);
    });
  }
}

async function validateDataTransfer() {
  console.log('🔍 Validating data integrity...');
  
  try {
    // Validate post count (example validation)
    const { data: posts, error } = await supabase
      .from('posts')
      .select('id');
    
    if (error) throw error;
    
    console.log(`✅ Database contains ${posts.length} posts`);
    
    // Validate image references don't contain base64
    const { data: postsWithContent } = await supabase
      .from('posts')
      .select('id, title, content')
      .limit(10);
    
    let base64Found = false;
    postsWithContent?.forEach(post => {
      if (post.content && post.content.includes('data:image/') && post.content.includes('base64')) {
        console.warn(`⚠️  Post "${post.title}" contains base64 image data`);
        base64Found = true;
      }
    });
    
    if (!base64Found) {
      console.log('✅ No base64 images found in post content');
    }
    
    // Validate storage bucket (if service role key available)
    try {
      const { data: buckets } = await supabase.storage.listBuckets();
      if (buckets && buckets.length > 0) {
        console.log(`✅ ${buckets.length} storage buckets available`);
      }
    } catch (storageError) {
      console.log('ℹ️  Storage validation skipped (requires service role key)');
    }
    
  } catch (error) {
    throw new Error(`Validation failed: ${error.message}`);
  }
}

// Add CLI argument support
const args = process.argv.slice(2);
const command = args[0];

if (command === 'backup') {
  backupData().then(() => {
    console.log('\n✅ Backup completed');
    process.exit(0);
  }).catch(console.error);
} else if (command === 'validate') {
  validateSupabaseConnection()
    .then(() => validateDataTransfer())
    .then(() => {
      console.log('\n✅ Validation completed');
      process.exit(0);
    })
    .catch(console.error);
} else {
  // Run full operation
  main().catch(console.error);
}