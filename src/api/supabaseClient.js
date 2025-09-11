import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://mcgrvexdrjkawtfxqckf.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZ3J2ZXhkcmprYXd0ZnhxY2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc1NjY0MjAsImV4cCI6MjA3MzE0MjQyMH0.mPuMAfcKmv6FiHyRDmoqo0uJo5y1ToaKqlYqNFGrjTI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);