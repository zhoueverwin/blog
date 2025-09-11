-- Disable Row Level Security temporarily for migration
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE author_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Add missing hobby column to author_profiles
ALTER TABLE author_profiles ADD COLUMN IF NOT EXISTS hobby TEXT;

-- Optional: Create policies if you want to keep RLS enabled after migration
-- Example policy for posts table (allow all operations for authenticated users)
-- CREATE POLICY "Allow all for authenticated users" ON posts
--   FOR ALL
--   TO authenticated
--   USING (true)
--   WITH CHECK (true);