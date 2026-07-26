
-- Drop existing table to ensure clean slate (Backup if needed, but this is settings)
DROP TABLE IF EXISTS system_settings;

-- Create Key-Value structure as expected by App.tsx
CREATE TABLE system_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL
);

-- Enable RLS
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Allow PUBLIC read access (Essential for Login page)
CREATE POLICY "Public can view system settings" ON system_settings
    FOR SELECT USING (true);

-- Allow Authenticated update (For Admin Panel)
CREATE POLICY "Admins can update system settings" ON system_settings
    FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can insert system settings" ON system_settings
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Insert Initial Maintenance Mode Value
INSERT INTO system_settings (key, value)
VALUES (
    'maintenance_mode', 
    '{"enabled": true, "message": "System under maintenance. Please check back later."}'::jsonb
);

INSERT INTO system_settings (key, value)
VALUES (
    'allow_registrations', 
    'true'::jsonb
);

INSERT INTO system_settings (key, value)
VALUES (
    '2fa_enabled', 
    'false'::jsonb
);
