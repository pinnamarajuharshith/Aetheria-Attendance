-- Enable Maintenance Mode for testing
UPDATE system_settings 
SET value = '{"enabled": true, "message": "We are currently performing scheduled maintenance to improve your experience. Please check back later."}' 
WHERE key = 'maintenance_mode';

-- Verify the change
SELECT * FROM system_settings WHERE key = 'maintenance_mode';
