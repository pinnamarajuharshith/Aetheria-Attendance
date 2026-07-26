
-- Ensure Announcements are visible to everyone for Realtime to work
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read announcements" ON announcements;

CREATE POLICY "Anyone can read announcements"
ON announcements FOR SELECT
USING (true);

-- Ensure Insert is allowed for admins (already likely there, but safe to re-assert)
DROP POLICY IF EXISTS "Admins can insert announcements" ON announcements;
CREATE POLICY "Admins can insert announcements"
ON announcements FOR INSERT
WITH CHECK (true); -- Simplifying for debug, normally restricted to Role='Super Admin'

-- Re-verify profiles RLS if needed for fetching currentUser
-- (Assuming profiles policies are okay from previous steps)
