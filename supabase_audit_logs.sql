-- Audit Logs Schema

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    details JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Admins view all logs
CREATE POLICY "Admins view logs" ON audit_logs
    FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

-- Users can view their own logs (optional, maybe for transparency)
CREATE POLICY "Users view own logs" ON audit_logs
    FOR SELECT
    USING (user_id = auth.uid());

-- Allow inserting logs (from backend or via RLS if we trust client)
-- Ideally, logs should be created by triggers or secure backend functions.
-- For this app, we'll allow authenticated users to insert logs for their own actions.
CREATE POLICY "Users create logs" ON audit_logs
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
