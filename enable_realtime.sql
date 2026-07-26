
-- 1. Snapshot of current publication settings (for debugging, if run in dashboard)
-- select * from pg_publication_tables where pubname = 'supabase_realtime';

-- 2. Add announcements table to the realtime publication
-- This is critical for receiving 'INSERT' events in the client
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;

-- 3. Verify it's added (optional, for your own check)
-- select * from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'announcements';
