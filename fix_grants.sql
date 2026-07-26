
-- Explicitly grant SELECT permission to the 'anon' (unauthenticated) role
GRANT SELECT ON system_settings TO anon;
GRANT SELECT ON system_settings TO authenticated;

-- Just in case, ensure the policy exists (re-run safe)
DROP POLICY IF EXISTS "Public can view system settings" ON system_settings;
CREATE POLICY "Public can view system settings" ON system_settings
    FOR SELECT USING (true);

-- Verify logic: Only valid if enabled=true in JSON
-- This row MUST exist.
INSERT INTO system_settings (key, value)
VALUES ('maintenance_mode', '{"enabled": true, "message": "System Maintenance"}'::jsonb)
ON CONFLICT (key) DO UPDATE 
SET value = '{"enabled": true, "message": "System Maintenance"}'::jsonb;
