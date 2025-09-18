#!/usr/bin/env node

/**
 * Migration Validation Script
 * Validates that the migration was successful
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';

// Load environment variables
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
const BUCKET_NAME = 'images';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables');
  console.error('Required: VITE_SUPABASE_URL, VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Regular expressions
const BASE64_IMAGE_REGEX = /data:image\/([a-zA-Z]*);base64,([^"'\s>]+)/g;
const STORAGE_URL_REGEX = /https:\/\/[^\/]+\/storage\/v1\/object\/public\/images\/[^"'\s>]+/g;

/**
 * Check if URL is accessible
 */
async function checkUrlAccessibility(url) {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Validate a single post
 */
async function validatePost(post) {
  const validation = {
    postId: post.id,
    title: post.title,
    slug: post.slug,
    type: post.type,
    status: post.status,
    contentValidation: {
      hasBase64Images: false,
      hasStorageUrls: false,
      base64Count: 0,
      storageUrlCount: 0,
      brokenUrls: [],
      accessibleUrls: []
    },
    excerptValidation: {
      hasBase64Images: false,
      hasStorageUrls: false,
      base64Count: 0,
      storageUrlCount: 0,
      brokenUrls: [],
      accessibleUrls: []
    },
    isValid: true,
    errors: []
  };

  // Validate content field
  if (post.content) {
    // Check for remaining base64 images
    const base64Matches = post.content.match(BASE64_IMAGE_REGEX);
    if (base64Matches) {
      validation.contentValidation.hasBase64Images = true;
      validation.contentValidation.base64Count = base64Matches.length;
      validation.isValid = false;
      validation.errors.push(`Content still contains ${base64Matches.length} base64 images`);
    }

    // Check for storage URLs
    const storageMatches = post.content.match(STORAGE_URL_REGEX);
    if (storageMatches) {
      validation.contentValidation.hasStorageUrls = true;
      validation.contentValidation.storageUrlCount = storageMatches.length;
      
      // Check URL accessibility
      for (const url of storageMatches) {
        const isAccessible = await checkUrlAccessibility(url);
        if (isAccessible) {
          validation.contentValidation.accessibleUrls.push(url);
        } else {
          validation.contentValidation.brokenUrls.push(url);
          validation.isValid = false;
          validation.errors.push(`Broken storage URL in content: ${url}`);
        }
      }
    }
  }

  // Validate excerpt field
  if (post.excerpt) {
    // Check for remaining base64 images
    const base64Matches = post.excerpt.match(BASE64_IMAGE_REGEX);
    if (base64Matches) {
      validation.excerptValidation.hasBase64Images = true;
      validation.excerptValidation.base64Count = base64Matches.length;
      validation.isValid = false;
      validation.errors.push(`Excerpt still contains ${base64Matches.length} base64 images`);
    }

    // Check for storage URLs
    const storageMatches = post.excerpt.match(STORAGE_URL_REGEX);
    if (storageMatches) {
      validation.excerptValidation.hasStorageUrls = true;
      validation.excerptValidation.storageUrlCount = storageMatches.length;
      
      // Check URL accessibility
      for (const url of storageMatches) {
        const isAccessible = await checkUrlAccessibility(url);
        if (isAccessible) {
          validation.excerptValidation.accessibleUrls.push(url);
        } else {
          validation.excerptValidation.brokenUrls.push(url);
          validation.isValid = false;
          validation.errors.push(`Broken storage URL in excerpt: ${url}`);
        }
      }
    }
  }

  return validation;
}

/**
 * Check storage bucket contents
 */
async function validateStorageBucket() {
  console.log('📦 Validating storage bucket...');
  
  try {
    const { data: files, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list('', {
        limit: 1000,
        offset: 0
      });

    if (error) {
      throw error;
    }

    console.log(`✅ Found ${files.length} files in storage bucket`);
    
    // Check file accessibility
    let accessibleFiles = 0;
    let brokenFiles = 0;
    
    for (const file of files.slice(0, 10)) { // Check first 10 files
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(file.name);
      
      const isAccessible = await checkUrlAccessibility(publicUrl);
      if (isAccessible) {
        accessibleFiles++;
      } else {
        brokenFiles++;
        console.log(`❌ Broken file: ${file.name}`);
      }
    }
    
    return {
      totalFiles: files.length,
      accessibleFiles,
      brokenFiles,
      sampleSize: Math.min(10, files.length)
    };
    
  } catch (error) {
    console.error('❌ Storage validation failed:', error);
    return null;
  }
}

/**
 * Main validation function
 */
async function validateMigration() {
  console.log('🔍 Starting migration validation...');
  
  try {
    // Fetch all posts
    console.log('📊 Fetching posts...');
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    console.log(`✅ Found ${posts.length} posts to validate`);

    // Validate each post
    const validations = [];
    let validPosts = 0;
    let invalidPosts = 0;
    let totalBase64Images = 0;
    let totalStorageUrls = 0;
    let totalBrokenUrls = 0;

    for (let i = 0; i < posts.length; i++) {
      const post = posts[i];
      console.log(`🔍 Validating ${i + 1}/${posts.length}: ${post.title}`);
      
      const validation = await validatePost(post);
      validations.push(validation);
      
      if (validation.isValid) {
        validPosts++;
      } else {
        invalidPosts++;
        console.log(`  ❌ Issues found: ${validation.errors.join(', ')}`);
      }
      
      totalBase64Images += validation.contentValidation.base64Count + validation.excerptValidation.base64Count;
      totalStorageUrls += validation.contentValidation.storageUrlCount + validation.excerptValidation.storageUrlCount;
      totalBrokenUrls += validation.contentValidation.brokenUrls.length + validation.excerptValidation.brokenUrls.length;
    }

    // Validate storage bucket
    const storageValidation = await validateStorageBucket();

    // Display results
    console.log('\n📈 VALIDATION RESULTS');
    console.log('====================');
    console.log(`Total Posts: ${posts.length}`);
    console.log(`Valid Posts: ${validPosts}`);
    console.log(`Invalid Posts: ${invalidPosts}`);
    console.log(`Remaining Base64 Images: ${totalBase64Images}`);
    console.log(`Storage URLs: ${totalStorageUrls}`);
    console.log(`Broken URLs: ${totalBrokenUrls}`);
    
    if (storageValidation) {
      console.log(`\n📦 STORAGE BUCKET`);
      console.log('================');
      console.log(`Total Files: ${storageValidation.totalFiles}`);
      console.log(`Accessible Files: ${storageValidation.accessibleFiles}/${storageValidation.sampleSize} (sample)`);
      console.log(`Broken Files: ${storageValidation.brokenFiles}/${storageValidation.sampleSize} (sample)`);
    }

    // Show invalid posts
    const invalidPostValidations = validations.filter(v => !v.isValid);
    if (invalidPostValidations.length > 0) {
      console.log('\n❌ INVALID POSTS');
      console.log('================');
      invalidPostValidations.forEach(validation => {
        console.log(`- ${validation.title} (${validation.postId})`);
        validation.errors.forEach(error => {
          console.log(`  • ${error}`);
        });
      });
    }

    // Overall migration status
    const migrationSuccessful = invalidPosts === 0 && totalBase64Images === 0 && totalBrokenUrls === 0;
    
    console.log('\n🎯 MIGRATION STATUS');
    console.log('==================');
    if (migrationSuccessful) {
      console.log('✅ Migration was SUCCESSFUL!');
      console.log('✅ All images migrated to storage');
      console.log('✅ No broken links found');
      console.log('✅ All posts are valid');
    } else {
      console.log('⚠️  Migration has ISSUES:');
      if (invalidPosts > 0) {
        console.log(`❌ ${invalidPosts} posts have validation errors`);
      }
      if (totalBase64Images > 0) {
        console.log(`❌ ${totalBase64Images} base64 images still remain`);
      }
      if (totalBrokenUrls > 0) {
        console.log(`❌ ${totalBrokenUrls} broken storage URLs found`);
      }
    }

    // Save validation report
    const reportDir = path.join(process.cwd(), 'migration-reports');
    await fs.mkdir(reportDir, { recursive: true });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFile = path.join(reportDir, `validation-report-${timestamp}.json`);
    
    const report = {
      summary: {
        totalPosts: posts.length,
        validPosts,
        invalidPosts,
        totalBase64Images,
        totalStorageUrls,
        totalBrokenUrls,
        migrationSuccessful,
        timestamp: new Date().toISOString()
      },
      storageValidation,
      detailedValidations: validations
    };
    
    await fs.writeFile(reportFile, JSON.stringify(report, null, 2));
    console.log(`\n💾 Validation report saved: ${reportFile}`);

  } catch (error) {
    console.error('❌ Validation failed:', error);
    process.exit(1);
  }
}

// Run validation
validateMigration();
