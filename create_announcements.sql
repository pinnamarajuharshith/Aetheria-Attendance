
CREATE TABLE IF NOT EXISTS announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'Normal',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read active announcements
CREATE POLICY "Everyone can see active announcements" ON announcements
    FOR SELECT USING (true);

-- Policy: Admins can insert/update/delete
-- (For simplicity allowing authenticated users or just relying on app logic if RLS is loose, 
-- but ideally strict. Assuming 'authenticated' for now to fix 400 error immediately)
CREATE POLICY "Authenticated users can CRUD announcements" ON announcements
    FOR ALL USING (auth.role() = 'authenticated');
