import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://mcgrvexdrjkawtfxqckf.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZ3J2ZXhkcmprYXd0ZnhxY2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc1NjY0MjAsImV4cCI6MjA3MzE0MjQyMH0.mPuMAfcKmv6FiHyRDmoqo0uJo5y1ToaKqlYqNFGrjTI';
const SUPABASE_SERVICE_ROLE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Admin client for operations that require bypassing RLS
export const supabaseAdmin = SUPABASE_SERVICE_ROLE_KEY 
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : supabase;

// Simple file upload function for Supabase storage
export const uploadFileToSupabase = async (file, bucketName = 'images') => {
  try {
    // First, check if the bucket exists
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    
    if (bucketsError) {
      console.error('Error checking buckets:', bucketsError);
      throw new Error('Unable to access storage. Please check your configuration.');
    }
    
    const bucketExists = buckets.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      throw new Error(`Storage bucket '${bucketName}' does not exist. Please create it in your Supabase dashboard.`);
    }
    
    const fileName = `${Date.now()}-${file.name}`;
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file);
    
    if (error) {
      console.error('Upload error:', error);
      if (error.message.includes('new row violates row-level security policy')) {
        throw new Error('Permission denied. Please check your storage policies in Supabase.');
      }
      throw error;
    }
    
    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);
    
    return { file_url: publicUrl };
  } catch (error) {
    console.error('Error uploading file to Supabase:', error);
    throw error;
  }
};