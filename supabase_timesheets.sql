-- Timesheets Schema

CREATE TABLE IF NOT EXISTS timesheets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    date DATE NOT NULL,
    project_name TEXT NOT NULL,
    hours DECIMAL(5, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE timesheets ENABLE ROW LEVEL SECURITY;

-- Users manage their own timesheets
CREATE POLICY "Users manage own timesheets" ON timesheets
    FOR ALL
    USING (user_id = auth.uid());

-- Admins can view all timesheets
CREATE POLICY "Admins view all timesheets" ON timesheets
    FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));
