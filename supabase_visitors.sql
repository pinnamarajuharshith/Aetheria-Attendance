-- Visitor Management Schema

CREATE TABLE IF NOT EXISTS visitors (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    photo_url TEXT,
    purpose TEXT,
    host_id UUID REFERENCES auth.users(id),
    check_in TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    check_out TIMESTAMP WITH TIME ZONE
);

ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;

-- Admins can manage all visitors
CREATE POLICY "Admins manage visitors" ON visitors
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

-- Hosts can view their visitors
CREATE POLICY "Hosts view their visitors" ON visitors
    FOR SELECT
    USING (host_id = auth.uid());
