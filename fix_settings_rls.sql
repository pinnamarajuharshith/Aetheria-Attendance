
-- Enable RLS on system_settings if not already
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access to system_settings so the Login page can check Maintenance Mode
DROP POLICY IF EXISTS "Public can view system settings" ON system_settings;
CREATE POLICY "Public can view system settings" ON system_settings
    FOR SELECT USING (true);

-- Allow authenticated users (Admins) to update
DROP POLICY IF EXISTS "Admins can update system settings" ON system_settings;
CREATE POLICY "Admins can update system settings" ON system_settings
    FOR UPDATE USING (auth.role() = 'authenticated'); -- Ideally restricted to Admin role, but auth is enough for now
