
-- 1. Enable RLS on announcements
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Anyone can read announcements" ON announcements;
DROP POLICY IF EXISTS "Admins can insert announcements" ON announcements;
DROP POLICY IF EXISTS "Admins can update announcements" ON announcements;
DROP POLICY IF EXISTS "Admins can delete announcements" ON announcements;

-- 3. Create permissive policies
-- Allow everyone to read
CREATE POLICY "Anyone can read announcements"
ON announcements FOR SELECT
USING (true);

-- Allow authenticated users (Admins) to INSERT
-- For debugging, we allow ALL authenticated users to insert, or you can restrict to role
CREATE POLICY "Authenticated users can insert announcements"
ON announcements FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to UPDATE/DELETE
CREATE POLICY "Authenticated users can update announcements"
ON announcements FOR UPDATE
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete announcements"
ON announcements FOR DELETE
USING (auth.role() = 'authenticated');

-- 4. Verify/Add missing columns if any (Just in case)
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS priority text DEFAULT 'Normal';
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS scheduled_for timestamptz;
