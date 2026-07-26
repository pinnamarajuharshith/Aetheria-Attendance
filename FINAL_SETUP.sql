-- Updated Setup Script (Safe to run multiple times)

-- 1. Fix User Courses
DROP TABLE IF EXISTS public.user_courses;
CREATE TABLE public.user_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    course_id TEXT NOT NULL,
    progress NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'Enrolled',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to user_courses" ON public.user_courses;
CREATE POLICY "Allow all access to user_courses" ON public.user_courses FOR ALL USING (true);

-- 2. Create missing tables (SAFE)
CREATE TABLE IF NOT EXISTS public.claims (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    employee_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    status TEXT DEFAULT 'Open',
    assigned_to TEXT
);

-- 3. Apply Policies safely
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to claims" ON public.claims;
CREATE POLICY "Allow all access to claims" ON public.claims FOR ALL USING (true);

ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to tickets" ON public.tickets;
CREATE POLICY "Allow all access to tickets" ON public.tickets FOR ALL USING (true);
