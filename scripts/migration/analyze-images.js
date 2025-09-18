#!/usr/bin/env node

/**
 * Image Analysis Script
 * Analyzes current database to understand image usage patterns
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';

// Load environment variables
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing required environment variables');
  console.error('Required: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

// Create Supabase client with anon key for read operations
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Regular expressions to find base64 images
const BASE64_IMAGE_REGEX = /data:image\/([a-zA-Z]*);base64,([^"'\s>]+)/g;
const IMG_TAG_REGEX = /<img[^>]+src="([^"]*)"[^>]*>/g;

/**
 * Extract base64 images from HTML content
 */
function extractBase64Images(content) {
  const images = [];
  let match;
  
  while ((match = BASE64_IMAGE_REGEX.exec(content)) !== null) {
    const [fullMatch, format, base64Data] = match;
    images.push({
      fullMatch,
      format: format.toLowerCase(),
      base64Data,
      size: Math.round((base64Data.length * 3) / 4), // Approximate size in bytes
      position: match.index
    });
  }
  
  return images;
}

/**
 * Extract all img tags from HTML content
 */
function extractImgTags(content) {
  const imgTags = [];
  let match;
  
  while ((match = IMG_TAG_REGEX.exec(content)) !== null) {
    const [fullMatch, src] = match;
    imgTags.push({
      fullMatch,
      src,
      position: match.index
    });
  }
  
  return imgTags;
}

/**
 * Analyze a single post
 */
function analyzePost(post) {
  const analysis = {
    postId: post.id,
    title: post.title,
    slug: post.slug,
    type: post.type,
    status: post.status,
    contentImages: [],
    excerptImages: [],
    coverImage: post.cover_image,
    ogImage: post.og_image,
    contentSize: post.content ? post.content.length : 0,
    excerptSize: post.excerpt ? post.excerpt.length : 0,
    hasBase64Images: false,
    totalImageSize: 0
  };

  // Analyze content field
  if (post.content) {
    const contentBase64Images = extractBase64Images(post.content);
    const contentImgTags = extractImgTags(post.content);
    
    analysis.contentImages = contentBase64Images;
    analysis.contentImgTags = contentImgTags;
    
    if (contentBase64Images.length > 0) {
      analysis.hasBase64Images = true;
      analysis.totalImageSize += contentBase64Images.reduce((sum, img) => sum + img.size, 0);
    }
  }

  // Analyze excerpt field
  if (post.excerpt) {
    const excerptBase64Images = extractBase64Images(post.excerpt);
    const excerptImgTags = extractImgTags(post.excerpt);
    
    analysis.excerptImages = excerptBase64Images;
    analysis.excerptImgTags = excerptImgTags;
    
    if (excerptBase64Images.length > 0) {
      analysis.hasBase64Images = true;
      analysis.totalImageSize += excerptBase64Images.reduce((sum, img) => sum + img.size, 0);
    }
  }

  return analysis;
}

/**
 * Main analysis function
 */
async function analyzeImages() {
  console.log('🔍 Starting image analysis...');
  
  try {
    // Fetch all posts
    console.log('📊 Fetching posts from database...');
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    console.log(`✅ Found ${posts.length} posts`);

    // Analyze each post
    const analyses = posts.map(analyzePost);
    
    // Generate summary statistics
    const summary = {
      totalPosts: posts.length,
      postsWithBase64Images: analyses.filter(a => a.hasBase64Images).length,
      totalBase64Images: analyses.reduce((sum, a) => sum + a.contentImages.length + a.excerptImages.length, 0),
      totalImageSize: analyses.reduce((sum, a) => sum + a.totalImageSize, 0),
      postsWithCoverImages: analyses.filter(a => a.coverImage).length,
      postsWithOgImages: analyses.filter(a => a.ogImage).length,
      averageContentSize: analyses.reduce((sum, a) => sum + a.contentSize, 0) / posts.length,
      averageExcerptSize: analyses.reduce((sum, a) => sum + a.excerptSize, 0) / posts.length,
      imageFormats: {},
      postsByType: {},
      postsByStatus: {}
    };

    // Count image formats
    analyses.forEach(analysis => {
      [...analysis.contentImages, ...analysis.excerptImages].forEach(img => {
        summary.imageFormats[img.format] = (summary.imageFormats[img.format] || 0) + 1;
      });
      
      summary.postsByType[analysis.type] = (summary.postsByType[analysis.type] || 0) + 1;
      summary.postsByStatus[analysis.status] = (summary.postsByStatus[analysis.status] || 0) + 1;
    });

    // Convert bytes to human readable format
    function formatBytes(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Display results
    console.log('\n📈 ANALYSIS RESULTS');
    console.log('==================');
    console.log(`Total Posts: ${summary.totalPosts}`);
    console.log(`Posts with Base64 Images: ${summary.postsWithBase64Images}`);
    console.log(`Total Base64 Images: ${summary.totalBase64Images}`);
    console.log(`Total Image Size: ${formatBytes(summary.totalImageSize)}`);
    console.log(`Posts with Cover Images: ${summary.postsWithCoverImages}`);
    console.log(`Posts with OG Images: ${summary.postsWithOgImages}`);
    console.log(`Average Content Size: ${formatBytes(summary.averageContentSize)}`);
    console.log(`Average Excerpt Size: ${formatBytes(summary.averageExcerptSize)}`);

    console.log('\n🖼️  IMAGE FORMATS');
    console.log('================');
    Object.entries(summary.imageFormats).forEach(([format, count]) => {
      console.log(`${format.toUpperCase()}: ${count} images`);
    });

    console.log('\n📝 POSTS BY TYPE');
    console.log('================');
    Object.entries(summary.postsByType).forEach(([type, count]) => {
      console.log(`${type}: ${count} posts`);
    });

    console.log('\n📊 POSTS BY STATUS');
    console.log('==================');
    Object.entries(summary.postsByStatus).forEach(([status, count]) => {
      console.log(`${status}: ${count} posts`);
    });

    // Show posts with base64 images
    const postsWithImages = analyses.filter(a => a.hasBase64Images);
    if (postsWithImages.length > 0) {
      console.log('\n🔍 POSTS WITH BASE64 IMAGES');
      console.log('===========================');
      postsWithImages.forEach(analysis => {
        const totalImages = analysis.contentImages.length + analysis.excerptImages.length;
        const totalSize = formatBytes(analysis.totalImageSize);
        console.log(`- ${analysis.title} (${analysis.type}, ${analysis.status})`);
        console.log(`  ID: ${analysis.postId}`);
        console.log(`  Images: ${totalImages} (${totalSize})`);
        console.log(`  Content: ${analysis.contentImages.length} images`);
        console.log(`  Excerpt: ${analysis.excerptImages.length} images`);
        console.log('');
      });
    }

    // Save detailed analysis to file
    const outputDir = path.join(process.cwd(), 'migration-analysis');
    await fs.mkdir(outputDir, { recursive: true });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const analysisFile = path.join(outputDir, `image-analysis-${timestamp}.json`);
    
    await fs.writeFile(analysisFile, JSON.stringify({
      summary,
      detailedAnalyses: analyses,
      timestamp: new Date().toISOString()
    }, null, 2));

    console.log(`\n💾 Detailed analysis saved to: ${analysisFile}`);

    // Migration recommendations
    console.log('\n💡 MIGRATION RECOMMENDATIONS');
    console.log('============================');
    
    if (summary.totalBase64Images === 0) {
      console.log('✅ No base64 images found. Migration not needed.');
    } else {
      console.log(`📦 Estimated storage needed: ${formatBytes(summary.totalImageSize)}`);
      console.log(`🔄 Posts to migrate: ${summary.postsWithBase64Images}`);
      console.log(`⏱️  Estimated migration time: ${Math.ceil(summary.totalBase64Images / 10)} minutes`);
      console.log(`💾 Database space to free: ${formatBytes(summary.totalImageSize)}`);
    }

  } catch (error) {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
  }
}

// Run analysis
analyzeImages();
