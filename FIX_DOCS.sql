-- FIX DOCUMENT UPLOADS
-- Run this in Supabase SQL Editor

-- 1. Create Documents Table
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    size NUMERIC,
    type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable RLS on Table
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to documents" ON public.documents;
CREATE POLICY "Allow all access to documents" ON public.documents FOR ALL USING (true);


-- 3. Create Storage Bucket 'documents' (if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Enable RLS on Storage Objects
-- Allow Public/Auth access to 'documents' bucket
DROP POLICY IF EXISTS "Allow Public Access to Documents" ON storage.objects;
CREATE POLICY "Allow Public Access to Documents"
ON storage.objects FOR ALL
USING ( bucket_id = 'documents' )
WITH CHECK ( bucket_id = 'documents' );

-- 5. Fix Manager Dashboard (just in case location was missing)
-- (Optional cleanup, skipping to keep script focused)
