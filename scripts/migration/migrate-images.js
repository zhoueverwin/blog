#!/usr/bin/env node

/**
 * Image Migration Script
 * Migrates base64 images from post content to Supabase storage
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Load environment variables
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
const BUCKET_NAME = 'images';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables');
  console.error('Required: VITE_SUPABASE_URL, VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key for admin access
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Regular expressions to find base64 images
const BASE64_IMAGE_REGEX = /data:image\/([a-zA-Z]*);base64,([^"'\s>]+)/g;

// Migration state
const migrationState = {
  totalPosts: 0,
  processedPosts: 0,
  totalImages: 0,
  migratedImages: 0,
  failedImages: 0,
  errors: [],
  startTime: null,
  endTime: null
};

/**
 * Generate unique filename for image
 */
function generateImageFilename(postId, imageIndex, format) {
  const timestamp = Date.now();
  const random = crypto.randomBytes(4).toString('hex');
  return `post-${postId}-${imageIndex}-${timestamp}-${random}.${format}`;
}

/**
 * Convert base64 to buffer
 */
function base64ToBuffer(base64Data) {
  return Buffer.from(base64Data, 'base64');
}

/**
 * Upload image to Supabase storage
 */
async function uploadImageToStorage(filename, imageBuffer, contentType) {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filename, imageBuffer, {
        contentType: `image/${contentType}`,
        upsert: false // Don't overwrite existing files
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filename);

    return { success: true, url: publicUrl, filename };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Extract and migrate images from content
 */
async function migrateImagesFromContent(content, postId, fieldName) {
  const images = [];
  let match;
  let imageIndex = 0;
  let updatedContent = content;

  // Reset regex lastIndex
  BASE64_IMAGE_REGEX.lastIndex = 0;

  while ((match = BASE64_IMAGE_REGEX.exec(content)) !== null) {
    const [fullMatch, format, base64Data] = match;
    const filename = generateImageFilename(postId, imageIndex, format);
    
    console.log(`  📤 Uploading ${fieldName} image ${imageIndex + 1} (${format})...`);
    
    const imageBuffer = base64ToBuffer(base64Data);
    const uploadResult = await uploadImageToStorage(filename, imageBuffer, format);
    
    if (uploadResult.success) {
      // Replace base64 image with storage URL
      updatedContent = updatedContent.replace(fullMatch, uploadResult.url);
      
      images.push({
        original: fullMatch,
        newUrl: uploadResult.url,
        filename: uploadResult.filename,
        format,
        size: imageBuffer.length
      });
      
      migrationState.migratedImages++;
      console.log(`  ✅ Uploaded: ${uploadResult.filename}`);
    } else {
      console.log(`  ❌ Failed to upload: ${uploadResult.error}`);
      migrationState.failedImages++;
      migrationState.errors.push({
        postId,
        fieldName,
        imageIndex,
        error: uploadResult.error
      });
    }
    
    imageIndex++;
  }

  return { updatedContent, images };
}

/**
 * Migrate a single post
 */
async function migratePost(post) {
  console.log(`\n🔄 Processing: ${post.title} (${post.id})`);
  
  let updatedPost = { ...post };
  let totalImagesInPost = 0;
  
  // Migrate content field
  if (post.content) {
    const contentResult = await migrateImagesFromContent(post.content, post.id, 'content');
    updatedPost.content = contentResult.updatedContent;
    totalImagesInPost += contentResult.images.length;
  }
  
  // Migrate excerpt field
  if (post.excerpt) {
    const excerptResult = await migrateImagesFromContent(post.excerpt, post.id, 'excerpt');
    updatedPost.excerpt = excerptResult.updatedContent;
    totalImagesInPost += excerptResult.images.length;
  }
  
  // Update post in database if images were migrated
  if (totalImagesInPost > 0) {
    try {
      const { error } = await supabase
        .from('posts')
        .update({
          content: updatedPost.content,
          excerpt: updatedPost.excerpt,
          updated_at: new Date().toISOString()
        })
        .eq('id', post.id);
      
      if (error) {
        throw error;
      }
      
      console.log(`  ✅ Updated database record`);
    } catch (error) {
      console.log(`  ❌ Failed to update database: ${error.message}`);
      migrationState.errors.push({
        postId: post.id,
        operation: 'database_update',
        error: error.message
      });
    }
  } else {
    console.log(`  ℹ️  No images to migrate`);
  }
  
  migrationState.processedPosts++;
  migrationState.totalImages += totalImagesInPost;
  
  return totalImagesInPost;
}

/**
 * Create backup of posts before migration
 */
async function createBackup() {
  console.log('💾 Creating backup...');
  
  try {
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*');

    if (error) {
      throw error;
    }

    const backupDir = path.join(process.cwd(), 'migration-backup');
    await fs.mkdir(backupDir, { recursive: true });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `posts-backup-${timestamp}.json`);
    
    await fs.writeFile(backupFile, JSON.stringify(posts, null, 2));
    
    console.log(`✅ Backup created: ${backupFile}`);
    return backupFile;
  } catch (error) {
    console.error('❌ Backup failed:', error);
    throw error;
  }
}

/**
 * Save migration log
 */
async function saveMigrationLog() {
  const logDir = path.join(process.cwd(), 'migration-logs');
  await fs.mkdir(logDir, { recursive: true });
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const logFile = path.join(logDir, `migration-log-${timestamp}.json`);
  
  const logData = {
    ...migrationState,
    duration: migrationState.endTime - migrationState.startTime,
    timestamp: new Date().toISOString()
  };
  
  await fs.writeFile(logFile, JSON.stringify(logData, null, 2));
  console.log(`📝 Migration log saved: ${logFile}`);
}

/**
 * Main migration function
 */
async function migrateImages() {
  console.log('🚀 Starting image migration...');
  migrationState.startTime = Date.now();
  
  try {
    // Create backup first
    const backupFile = await createBackup();
    
    // Check if bucket exists
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
    if (bucketError) {
      throw bucketError;
    }
    
    const bucketExists = buckets.some(bucket => bucket.name === BUCKET_NAME);
    if (!bucketExists) {
      console.log(`📦 Creating bucket: ${BUCKET_NAME}`);
      const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true
      });
      
      if (createError) {
        throw createError;
      }
    }
    
    // Fetch all posts
    console.log('📊 Fetching posts...');
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    migrationState.totalPosts = posts.length;
    console.log(`✅ Found ${posts.length} posts to process`);

    // Process each post
    for (const post of posts) {
      await migratePost(post);
      
      // Progress indicator
      const progress = Math.round((migrationState.processedPosts / migrationState.totalPosts) * 100);
      console.log(`📈 Progress: ${progress}% (${migrationState.processedPosts}/${migrationState.totalPosts})`);
    }

    migrationState.endTime = Date.now();
    
    // Display results
    console.log('\n🎉 MIGRATION COMPLETED');
    console.log('=====================');
    console.log(`Total Posts: ${migrationState.totalPosts}`);
    console.log(`Processed Posts: ${migrationState.processedPosts}`);
    console.log(`Total Images: ${migrationState.totalImages}`);
    console.log(`Migrated Images: ${migrationState.migratedImages}`);
    console.log(`Failed Images: ${migrationState.failedImages}`);
    console.log(`Duration: ${Math.round((migrationState.endTime - migrationState.startTime) / 1000)}s`);
    
    if (migrationState.errors.length > 0) {
      console.log(`\n⚠️  ERRORS (${migrationState.errors.length}):`);
      migrationState.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error.postId}: ${error.error}`);
      });
    }
    
    // Save migration log
    await saveMigrationLog();
    
    console.log(`\n💾 Backup file: ${backupFile}`);
    console.log('✅ Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    migrationState.endTime = Date.now();
    await saveMigrationLog();
    process.exit(1);
  }
}

// Run migration
migrateImages();
