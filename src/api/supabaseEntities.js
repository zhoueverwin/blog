import { supabase, supabaseAdmin } from './supabaseClient';

// Generate MongoDB-style ObjectId (24 character hex string)
const generateObjectId = () => {
  // 4-byte timestamp (8 hex chars)
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  
  // 5-byte random value (10 hex chars)
  const random = Array.from({length: 10}, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  
  // 3-byte incrementing counter (6 hex chars) - simple random for now
  const counter = Array.from({length: 6}, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  
  return timestamp + random + counter;
};

// Post operations
export const Post = {
  findMany: async (filters = {}) => {
    let query = supabase.from('posts').select('*');
    
    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query = query.eq(key, value);
      }
    });
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  
  findUnique: async (id) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },
  
  create: async (postData) => {
    const dataWithId = {
      ...postData,
      id: postData.id || generateObjectId()
    };
    
    const { data, error } = await supabaseAdmin
      .from('posts')
      .insert(dataWithId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  update: async (id, updateData) => {
    const { data, error } = await supabaseAdmin
      .from('posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  delete: async (id) => {
    const { error } = await supabaseAdmin
      .from('posts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// ContactSubmission operations
export const ContactSubmission = {
  findMany: async (filters = {}) => {
    let query = supabase.from('contact_submissions').select('*');
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query = query.eq(key, value);
      }
    });
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  
  create: async (submissionData) => {
    const dataWithId = {
      ...submissionData,
      id: submissionData.id || generateObjectId()
    };
    
    const { data, error } = await supabaseAdmin
      .from('contact_submissions')
      .insert(dataWithId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  update: async (id, updateData) => {
    const { data, error } = await supabaseAdmin
      .from('contact_submissions')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// AuthorProfile operations
export const AuthorProfile = {
  findMany: async () => {
    const { data, error } = await supabase
      .from('author_profiles')
      .select('*');
    
    if (error) throw error;
    return data;
  },
  
  findUnique: async (id) => {
    const { data, error } = await supabase
      .from('author_profiles')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },
  
  create: async (profileData) => {
    const dataWithId = {
      ...profileData,
      id: profileData.id || generateObjectId()
    };
    
    const { data, error } = await supabaseAdmin
      .from('author_profiles')
      .insert(dataWithId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  update: async (id, updateData) => {
    const { data, error } = await supabaseAdmin
      .from('author_profiles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// User operations (if you need auth)
export const User = {
  // Add user auth operations here if needed
};