import { supabase } from './supabaseClient';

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
    const { data, error } = await supabase
      .from('posts')
      .insert(postData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  update: async (id, updateData) => {
    const { data, error } = await supabase
      .from('posts')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  delete: async (id) => {
    const { error } = await supabase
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
    const { data, error } = await supabase
      .from('contact_submissions')
      .insert(submissionData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
  
  update: async (id, updateData) => {
    const { data, error } = await supabase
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
  
  update: async (id, updateData) => {
    const { data, error } = await supabase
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