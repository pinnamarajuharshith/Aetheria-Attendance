-- Create system_settings table for Admin Panel
CREATE TABLE IF NOT EXISTS public.system_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by TEXT
);

-- Enable RLS
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Policies for system_settings
DROP POLICY IF EXISTS "Allow read access to all users" ON public.system_settings;
CREATE POLICY "Allow read access to all users" ON public.system_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow write access to admins only" ON public.system_settings;
CREATE POLICY "Allow write access to admins only" ON public.system_settings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE email = auth.email() AND role IN ('Super Admin', 'Admin'))
);

-- Insert default settings if they don't exist
INSERT INTO public.system_settings (key, value) VALUES 
('maintenance_mode', 'false'::jsonb),
('allow_registrations', 'true'::jsonb),
('2fa_enabled', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Ensure tickets table has employee_id column (Fix for existing tables)
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS employee_id TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Other';
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'Medium';

-- Fix RLS for Tickets (Help Desk)
-- Ensure users can see their own tickets and Admins can see all
DROP POLICY IF EXISTS "Enable read access for users to their own tickets" ON public.tickets;
CREATE POLICY "Enable read access for users to their own tickets" ON public.tickets FOR SELECT USING (
    employee_id = auth.email() OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE email = auth.email() AND role IN ('Super Admin', 'Admin'))
);

-- Ensure users can create tickets
DROP POLICY IF EXISTS "Enable insert access for users" ON public.tickets;
CREATE POLICY "Enable insert access for users" ON public.tickets FOR INSERT WITH CHECK (
    employee_id = auth.email()
);

-- Ensure Admins can update tickets
DROP POLICY IF EXISTS "Enable update access for admins" ON public.tickets;
CREATE POLICY "Enable update access for admins" ON public.tickets FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE email = auth.email() AND role IN ('Super Admin', 'Admin'))
);
