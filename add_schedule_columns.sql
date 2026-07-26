
-- Add scheduled_for column to announcements if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'announcements' AND column_name = 'scheduled_for') THEN
        ALTER TABLE announcements ADD COLUMN scheduled_for TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

-- Scheduled Maintenance is stored in 'system_settings' under 'maintenance_schedule' key
-- No schema change needed for that, as it is JSONB.
-- Example value: { "start": "2023-12-01T10:00:00Z", "end": "2023-12-01T12:00:00Z" }
