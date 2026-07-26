
-- Force Drop to ensure clean slate
DROP TABLE IF EXISTS announcements CASCADE;

-- Recreate Table with Exact Frontend Schema
CREATE TABLE announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'Normal',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policy 1: Everyone can read
CREATE POLICY "Public read announcements" ON announcements 
    FOR SELECT USING (true);

-- Policy 2: Authenticated users (Admins) can Insert/Update/Delete
-- Using 'true' for check to match previous "Admins manage" logic broadly, 
-- or restrict to auth.role() = 'authenticated'
CREATE POLICY "Admins manage announcements" ON announcements 
    FOR ALL USING (auth.role() = 'authenticated');
