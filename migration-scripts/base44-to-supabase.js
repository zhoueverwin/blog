// Base44 to Supabase Migration Script
// Run with: node migration-scripts/base44-to-supabase.js

import fetch from 'node-fetch';
import { createClient } from '@supabase/supabase-js';

// Configuration - Update these values
const BASE44_APP_ID = '687d8c564f9965ffe4107852';
const BASE44_API_KEY = '7ff123e4964649be8fb8d876f3c48252';
const SUPABASE_URL = 'https://mcgrvexdrjkawtfxqckf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZ3J2ZXhkcmprYXd0ZnhxY2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc1NjY0MjAsImV4cCI6MjA3MzE0MjQyMH0.mPuMAfcKmv6FiHyRDmoqo0uJo5y1ToaKqlYqNFGrjTI';

// Service role key for bypassing RLS
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZ3J2ZXhkcmprYXd0ZnhxY2tmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzU2NjQyMCwiZXhwIjoyMDczMTQyNDIwfQ.r8fmNMU58N9Z71vBYiF6G8H96u6rDVEbfmRp57hTWmU';
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function fetchBase44Data(entityType) {
  try {
    const response = await fetch(`https://app.base44.com/api/apps/${BASE44_APP_ID}/entities/${entityType}`, {
      headers: {
        'api_key': BASE44_API_KEY,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching ${entityType}:`, error);
    return [];
  }
}

async function migratePosts() {
  console.log('Fetching posts from Base44...');
  const posts = await fetchBase44Data('Post');
  
  console.log(`Found ${posts.length} posts to migrate`);
  
  for (const post of posts) {
    try {
      // Generate slug from title if missing
      const generateSlug = (title) => {
        return title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .substring(0, 100);
      };

      // Transform Base44 post to Supabase schema
      const supabasePost = {
        id: post.id,
        title: post.title,
        slug: post.slug || generateSlug(post.title),
        content: post.content,
        excerpt: post.excerpt,
        type: post.type,
        status: post.status,
        is_featured: post.is_featured,
        cover_image: post.cover_image,
        tags: post.tags,
        youtube_id: post.youtube_id,
        podcast_embed: post.podcast_embed,
        book_rating: post.book_rating,
        book_author: post.book_author,
        reading_time: post.reading_time,
        meta_title: post.meta_title,
        meta_description: post.meta_description,
        og_image: post.og_image,
        canonical_url: post.canonical_url,
        focus_keyword: post.focus_keyword,
        created_at: post.created_date || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      // Insert into Supabase (use upsert to handle duplicates)
      const { error } = await supabaseAdmin
        .from('posts')
        .upsert(supabasePost, { onConflict: 'id' });
        
      if (error) {
        console.error(`Error inserting post ${post.id}:`, error);
      } else {
        console.log(`Migrated post: ${post.title}`);
      }
      
    } catch (error) {
      console.error(`Error processing post ${post.id}:`, error);
    }
  }
}

async function migrateContactSubmissions() {
  console.log('Fetching contact submissions from Base44...');
  const submissions = await fetchBase44Data('ContactSubmission');
  
  console.log(`Found ${submissions.length} contact submissions to migrate`);
  
  for (const submission of submissions) {
    try {
      const supabaseSubmission = {
        id: submission.id,
        name: submission.name,
        email: submission.email,
        message: submission.message,
        subject: submission.subject,
        status: submission.status || 'new',
        created_at: submission.created_date || new Date().toISOString()
      };
      
      const { error } = await supabaseAdmin
        .from('contact_submissions')
        .upsert(supabaseSubmission, { onConflict: 'id' });
        
      if (error) {
        console.error(`Error inserting submission ${submission.id}:`, error);
      } else {
        console.log(`Migrated submission from: ${submission.name}`);
      }
      
    } catch (error) {
      console.error(`Error processing submission ${submission.id}:`, error);
    }
  }
}

async function migrateAuthorProfiles() {
  console.log('Fetching author profiles from Base44...');
  const profiles = await fetchBase44Data('AuthorProfile');
  
  console.log(`Found ${profiles.length} author profiles to migrate`);
  
  for (const profile of profiles) {
    try {
      const supabaseProfile = {
        id: profile.id,
        name: profile.author_name,
        bio: profile.about_story || profile.about_intro,
        avatar_url: profile.profile_image,
        email: profile.email,
        location: profile.location,
        tagline: profile.tagline,
        hobby: profile.hobby,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const { error } = await supabaseAdmin
        .from('author_profiles')
        .upsert(supabaseProfile, { onConflict: 'id' });
        
      if (error) {
        console.error(`Error inserting profile ${profile.id}:`, error);
      } else {
        console.log(`Migrated profile: ${profile.author_name}`);
      }
      
    } catch (error) {
      console.error(`Error processing profile ${profile.id}:`, error);
    }
  }
}

async function migrateAllData() {
  console.log('Starting migration from Base44 to Supabase...');
  
  // Migrate all entities
  await migratePosts();
  await migrateContactSubmissions();
  await migrateAuthorProfiles();
  
  console.log('Migration completed!');
}

// Run migration
migrateAllData().catch(console.error);