-- Create travel_claims table
CREATE TABLE IF NOT EXISTS public.claims (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'Pending',
    approved_amount NUMERIC DEFAULT 0,
    is_cleared BOOLEAN DEFAULT FALSE,
    admin_remarks TEXT,
    employee_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tickets table (Help Desk)
CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    employee_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    status TEXT DEFAULT 'Open',
    assigned_to TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create timesheets table
CREATE TABLE IF NOT EXISTS public.timesheets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    date DATE NOT NULL,
    project TEXT,
    task TEXT,
    hours NUMERIC NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create performance_reviews table
CREATE TABLE IF NOT EXISTS public.performance_reviews (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    employee_id TEXT NOT NULL,
    reviewer_id TEXT NOT NULL,
    review_period TEXT NOT NULL,
    rating NUMERIC NOT NULL,
    feedback TEXT,
    goals TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_courses table (LMS)
CREATE TABLE IF NOT EXISTS public.user_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    course_id TEXT NOT NULL,
    progress NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'Enrolled',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create calendar_events table
CREATE TABLE IF NOT EXISTS public.calendar_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    description TEXT,
    created_by TEXT NOT NULL,
    type TEXT DEFAULT 'Meeting',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create leave_requests table if not exists (handling potential missing table)
CREATE TABLE IF NOT EXISTS public.leave_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL,
    leave_type TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'Pending',
    manager_remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create leave_balances table
CREATE TABLE IF NOT EXISTS public.leave_balances (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    casual_leave NUMERIC DEFAULT 12,
    sick_leave NUMERIC DEFAULT 12,
    earned_leave NUMERIC DEFAULT 15,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables (optional but good practice, defaulting to public for now to avoid 406/401)
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to claims" ON public.claims;
CREATE POLICY "Allow all access to claims" ON public.claims FOR ALL USING (true);

ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to tickets" ON public.tickets;
CREATE POLICY "Allow all access to tickets" ON public.tickets FOR ALL USING (true);

ALTER TABLE public.timesheets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to timesheets" ON public.timesheets;
CREATE POLICY "Allow all access to timesheets" ON public.timesheets FOR ALL USING (true);

ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to performance_reviews" ON public.performance_reviews;
CREATE POLICY "Allow all access to performance_reviews" ON public.performance_reviews FOR ALL USING (true);

ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to user_courses" ON public.user_courses;
CREATE POLICY "Allow all access to user_courses" ON public.user_courses FOR ALL USING (true);

ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to calendar_events" ON public.calendar_events;
CREATE POLICY "Allow all access to calendar_events" ON public.calendar_events FOR ALL USING (true);

ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to leave_requests" ON public.leave_requests;
CREATE POLICY "Allow all access to leave_requests" ON public.leave_requests FOR ALL USING (true);

ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to leave_balances" ON public.leave_balances;
CREATE POLICY "Allow all access to leave_balances" ON public.leave_balances FOR ALL USING (true);
