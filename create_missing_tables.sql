-- Create Travel Claims Table
CREATE TABLE IF NOT EXISTS travel_claims (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    employee_name TEXT,
    email TEXT,
    amount NUMERIC,
    purpose TEXT,
    date DATE,
    description TEXT,
    receipt_url TEXT,
    status TEXT DEFAULT 'Pending', -- Pending, Approved, Rejected
    approved_amount NUMERIC,
    is_cleared BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Workflows Table
CREATE TABLE IF NOT EXISTS workflows (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT,
    trigger_type TEXT,
    description TEXT,
    steps JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Job Postings Table (Recruitment)
CREATE TABLE IF NOT EXISTS job_postings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT,
    department TEXT,
    location TEXT,
    type TEXT, -- Full-time, Contract
    description TEXT,
    requirements TEXT,
    status TEXT DEFAULT 'Open',
    posted_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Applicants Table (Recruitment)
CREATE TABLE IF NOT EXISTS applicants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    job_id UUID REFERENCES job_postings(id),
    name TEXT,
    email TEXT,
    phone TEXT,
    resume_url TEXT,
    status TEXT DEFAULT 'Applied', -- Applied, Interview, Offer, Rejected
    applied_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Calendar Events Table
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    type TEXT, -- Meeting, Holiday, Event
    description TEXT,
    created_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Onboarding Tasks Table
CREATE TABLE IF NOT EXISTS onboarding_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT,
    description TEXT,
    assigned_role TEXT, -- e.g., 'Software Engineer'
    due_date DATE,
    is_required BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create User Courses Table (LMS)
CREATE TABLE IF NOT EXISTS user_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT, -- email or uuid
    course_id TEXT,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Not Started',
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS (Optional - allowing public for now or assume existing policy)
ALTER TABLE travel_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_courses ENABLE ROW LEVEL SECURITY;

-- Simple policies to allow access (Adjust as needed)
CREATE POLICY "Enable all access for now" ON travel_claims FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON workflows FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON job_postings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON applicants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON calendar_events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON onboarding_tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for now" ON user_courses FOR ALL USING (true) WITH CHECK (true);
