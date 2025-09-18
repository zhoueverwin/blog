#!/usr/bin/env node

/**
 * Migration Rollback Script
 * Restores database from backup in case migration fails
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables');
  console.error('Required: VITE_SUPABASE_URL, VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

/**
 * List available backup files
 */
async function listBackups() {
  const backupDir = path.join(process.cwd(), 'migration-backup');
  
  try {
    const files = await fs.readdir(backupDir);
    const backupFiles = files
      .filter(file => file.startsWith('posts-backup-') && file.endsWith('.json'))
      .sort()
      .reverse(); // Most recent first
    
    return backupFiles.map(file => ({
      filename: file,
      path: path.join(backupDir, file),
      timestamp: file.replace('posts-backup-', '').replace('.json', '')
    }));
  } catch (error) {
    console.error('❌ Could not read backup directory:', error.message);
    return [];
  }
}

/**
 * Restore database from backup
 */
async function restoreFromBackup(backupPath) {
  console.log(`🔄 Restoring from backup: ${backupPath}`);
  
  try {
    // Read backup file
    const backupData = await fs.readFile(backupPath, 'utf8');
    const posts = JSON.parse(backupData);
    
    console.log(`📊 Found ${posts.length} posts in backup`);
    
    // Clear existing posts (be careful!)
    console.log('🗑️  Clearing existing posts...');
    const { error: deleteError } = await supabase
      .from('posts')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all posts
    
    if (deleteError) {
      throw deleteError;
    }
    
    // Restore posts from backup
    console.log('📥 Restoring posts...');
    const { error: insertError } = await supabase
      .from('posts')
      .insert(posts);
    
    if (insertError) {
      throw insertError;
    }
    
    console.log('✅ Database restored successfully!');
    return true;
    
  } catch (error) {
    console.error('❌ Restore failed:', error);
    return false;
  }
}

/**
 * Validate backup file
 */
async function validateBackup(backupPath) {
  try {
    const backupData = await fs.readFile(backupPath, 'utf8');
    const posts = JSON.parse(backupData);
    
    if (!Array.isArray(posts)) {
      throw new Error('Backup file does not contain an array of posts');
    }
    
    if (posts.length === 0) {
      throw new Error('Backup file is empty');
    }
    
    // Check if posts have required fields
    const requiredFields = ['id', 'title', 'content'];
    const firstPost = posts[0];
    
    for (const field of requiredFields) {
      if (!(field in firstPost)) {
        throw new Error(`Backup file missing required field: ${field}`);
      }
    }
    
    console.log(`✅ Backup file is valid (${posts.length} posts)`);
    return true;
    
  } catch (error) {
    console.error('❌ Backup validation failed:', error.message);
    return false;
  }
}

/**
 * Main rollback function
 */
async function rollback() {
  console.log('🔄 Starting rollback process...');
  
  try {
    // List available backups
    const backups = await listBackups();
    
    if (backups.length === 0) {
      console.error('❌ No backup files found in migration-backup directory');
      console.log('💡 Make sure you have run the migration script first to create a backup');
      process.exit(1);
    }
    
    console.log('\n📋 Available backups:');
    backups.forEach((backup, index) => {
      console.log(`${index + 1}. ${backup.filename} (${backup.timestamp})`);
    });
    
    // Use the most recent backup by default
    const selectedBackup = backups[0];
    console.log(`\n🎯 Using most recent backup: ${selectedBackup.filename}`);
    
    // Validate backup
    if (!await validateBackup(selectedBackup.path)) {
      console.error('❌ Backup validation failed. Aborting rollback.');
      process.exit(1);
    }
    
    // Confirm rollback
    console.log('\n⚠️  WARNING: This will completely replace your current database with the backup!');
    console.log('⚠️  All current data will be lost!');
    console.log('⚠️  Make sure you really want to do this!');
    
    // In a real scenario, you might want to add a confirmation prompt here
    // For now, we'll proceed with the rollback
    
    // Perform rollback
    const success = await restoreFromBackup(selectedBackup.path);
    
    if (success) {
      console.log('\n🎉 Rollback completed successfully!');
      console.log('✅ Your database has been restored to the backup state');
      console.log('🔄 You may need to restart your application');
    } else {
      console.log('\n❌ Rollback failed!');
      console.log('🚨 Your database may be in an inconsistent state');
      console.log('📞 Contact support immediately');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Rollback process failed:', error);
    process.exit(1);
  }
}

// Run rollback
rollback();
