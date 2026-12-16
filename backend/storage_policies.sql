-- ClassDB — COMPLETE Storage Fix
-- Run this in Supabase SQL Editor to fix the upload RLS issue.
-- This does 3 things:
--   1. Ensures the materials bucket exists and is PUBLIC
--   2. Drops any conflicting storage policies
--   3. Creates correct permissive policies for upload/read

-- Step 1: Make the materials bucket public
-- (If you already created it, this updates it to be public)
UPDATE storage.buckets 
SET public = true 
WHERE id = 'materials';

-- If the bucket doesn't exist yet, create it:
INSERT INTO storage.buckets (id, name, public) 
VALUES ('materials', 'materials', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Step 2: Drop any conflicting policies (ignore errors if they don't exist)
DO $$ 
BEGIN
    EXECUTE 'DROP POLICY IF EXISTS "Allow material uploads" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow material reads" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow material updates" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow all uploads" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow all reads" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow uploads" ON storage.objects';
    EXECUTE 'DROP POLICY IF EXISTS "Allow reads" ON storage.objects';
END $$;

-- Step 3: Create clean, permissive policies
CREATE POLICY "classdb_storage_insert"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'materials');

CREATE POLICY "classdb_storage_select"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'materials');

CREATE POLICY "classdb_storage_update"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'materials');

CREATE POLICY "classdb_storage_delete"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'materials');
