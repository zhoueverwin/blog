-- Add missing columns to author_profiles table
ALTER TABLE author_profiles 
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS tagline TEXT,
ADD COLUMN IF NOT EXISTS hobby TEXT;

-- Verify the schema
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'author_profiles' 
ORDER BY ordinal_position;