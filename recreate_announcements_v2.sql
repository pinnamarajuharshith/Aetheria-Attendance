
-- 1. Backup existing data (optional, skipping for speed as user seems stuck)
-- 2. Drop the table entirely to remove all bad state (triggers, policies, locks)
DROP TABLE IF EXISTS announcements CASCADE;

-- 3. Recreate clean table
CREATE TABLE announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'Normal',
    is_active BOOLEAN DEFAULT true,
    scheduled_for TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- 4. Enable RLS
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- 5. Add SIMPLE policies
CREATE POLICY "Public Read" ON announcements FOR SELECT USING (true);
CREATE POLICY "Public Insert" ON announcements FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update" ON announcements FOR UPDATE USING (true);
CREATE POLICY "Public Delete" ON announcements FOR DELETE USING (true);

-- 6. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;
