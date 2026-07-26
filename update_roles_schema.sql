-- 1. Add office_location to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS office_location TEXT;

-- 2. Ensure roles table structure is correct
CREATE TABLE IF NOT EXISTS roles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

-- Add columns if they don't exist
ALTER TABLE roles ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE roles ADD COLUMN IF NOT EXISTS permissions JSONB; 

-- 3. Insert or Update Roles
INSERT INTO roles (name, description, permissions) VALUES
('HR', 'Human Resources - Managed Recruitment, Payroll, Leaves', '["manage_users", "manage_payroll", "manage_leaves"]'),
('Manager', 'Location Manager - Managed specific office employees', '["view_location", "manage_attendance"]'),
('CEO', 'Chief Executive Officer - Full Read Access', '["view_all"]')
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  permissions = EXCLUDED.permissions;

-- 4. Create System Settings (Maintenance Mode)
-- First ensure table exists
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Then explicitly add columns to handle existing table case
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS maintenance_mode BOOLEAN DEFAULT FALSE;
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE system_settings ADD COLUMN IF NOT EXISTS notification_sent BOOLEAN DEFAULT FALSE;

-- 5. Insert default system settings if empty
INSERT INTO system_settings (maintenance_mode, notification_sent)
SELECT FALSE, FALSE
WHERE NOT EXISTS (SELECT 1 FROM system_settings);

-- Enable Maintenance Mode for testing
UPDATE system_settings 
SET value = '{"enabled": true, "message": "System under maintenance. please check back later."}' 
WHERE key = 'maintenance_mode';
