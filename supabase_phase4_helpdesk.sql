-- Create tickets table
CREATE TABLE IF NOT EXISTS tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL, -- 'IT', 'HR', 'Payroll', 'Other'
    priority TEXT NOT NULL DEFAULT 'Medium', -- 'Low', 'Medium', 'High', 'Critical'
    status TEXT NOT NULL DEFAULT 'Open', -- 'Open', 'In Progress', 'Resolved', 'Closed'
    assigned_to TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Employees can view their own tickets" ON tickets
    FOR SELECT USING (auth.jwt() ->> 'email' = employee_id);

CREATE POLICY "Admins can view all tickets" ON tickets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.email = auth.jwt() ->> 'email'
            AND profiles.role IN ('Admin', 'Super Admin')
        )
    );

CREATE POLICY "Employees can create tickets" ON tickets
    FOR INSERT WITH CHECK (auth.jwt() ->> 'email' = employee_id);

CREATE POLICY "Admins can update tickets" ON tickets
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.email = auth.jwt() ->> 'email'
            AND profiles.role IN ('Admin', 'Super Admin')
        )
    );

-- Employees can update their own tickets (e.g. to close them or add comments if we had a comments table, but here maybe just status?)
-- For now let's restrict updates to Admins, or maybe allow employees to close their own tickets?
-- Let's allow employees to update if they own it, but maybe restrict columns in frontend or trigger.
-- For simplicity, let's allow employees to update their own tickets for now (e.g. to add more info if we allowed editing description).
CREATE POLICY "Employees can update their own tickets" ON tickets
    FOR UPDATE USING (auth.jwt() ->> 'email' = employee_id);
