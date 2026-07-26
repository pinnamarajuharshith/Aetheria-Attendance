-- Phase 4: The "Everything" Bundle - Comprehensive Schema Update

-- 1. Leave Management Upgrade
CREATE TABLE IF NOT EXISTS leave_balances (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    sick_leave INT DEFAULT 12,
    casual_leave INT DEFAULT 12,
    earned_leave INT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own balances" ON leave_balances FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage balances" ON leave_balances FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

-- 2. Shift Management
-- (shifts table already exists from Phase 1, adding shift_id to profiles)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS shift_id UUID REFERENCES shifts(id);

-- 3. Announcements System
CREATE TABLE IF NOT EXISTS announcements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    author_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone views announcements" ON announcements FOR SELECT USING (true);
CREATE POLICY "Admins create announcements" ON announcements FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

-- 4. Document Repository
CREATE TABLE IF NOT EXISTS documents (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT CHECK (type IN ('Policy', 'Personal')),
    user_id UUID REFERENCES auth.users(id), -- Null for Policy
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View Policies or Own Docs" ON documents FOR SELECT USING (
    type = 'Policy' OR user_id = auth.uid() OR 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
CREATE POLICY "Admins manage all docs" ON documents FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
CREATE POLICY "Users upload own docs" ON documents FOR INSERT WITH CHECK (user_id = auth.uid());

-- 5. Asset Management
CREATE TABLE IF NOT EXISTS assets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    serial_number TEXT,
    assigned_to UUID REFERENCES auth.users(id),
    status TEXT DEFAULT 'Active',
    purchase_date DATE
);
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage assets" ON assets FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
CREATE POLICY "Users view assigned assets" ON assets FOR SELECT USING (assigned_to = auth.uid());

-- 6. Team Calendar & Holidays
CREATE TABLE IF NOT EXISTS holidays (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    date DATE NOT NULL,
    type TEXT DEFAULT 'Public'
);
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone views holidays" ON holidays FOR SELECT USING (true);
CREATE POLICY "Admins manage holidays" ON holidays FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    type TEXT,
    user_id UUID REFERENCES auth.users(id)
);
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone views events" ON calendar_events FOR SELECT USING (true);
CREATE POLICY "Users manage own events" ON calendar_events FOR ALL USING (user_id = auth.uid());

-- 7. Onboarding & Offboarding
CREATE TABLE IF NOT EXISTS workflows (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT CHECK (type IN ('Onboarding', 'Offboarding'))
);
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY; -- Admin only
CREATE POLICY "Admins manage workflows" ON workflows FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

CREATE TABLE IF NOT EXISTS workflow_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    assigned_to UUID REFERENCES auth.users(id)
);
ALTER TABLE workflow_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view assigned tasks" ON workflow_tasks FOR SELECT USING (assigned_to = auth.uid());
CREATE POLICY "Users update assigned tasks" ON workflow_tasks FOR UPDATE USING (assigned_to = auth.uid());
CREATE POLICY "Admins manage all tasks" ON workflow_tasks FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

-- 8. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    details JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view logs" ON audit_logs FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
-- Trigger to auto-log actions would be ideal, but for now we'll insert manually from backend/frontend

-- 9. Performance Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    reviewer_id UUID REFERENCES auth.users(id),
    reviewee_id UUID REFERENCES auth.users(id),
    period TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own reviews" ON reviews FOR SELECT USING (reviewee_id = auth.uid());
CREATE POLICY "Admins/Managers manage reviews" ON reviews FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('Super Admin', 'Manager'))
);

-- 10. Help Desk / Ticketing
CREATE TABLE IF NOT EXISTS tickets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    requester_id UUID REFERENCES auth.users(id),
    subject TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Open',
    priority TEXT DEFAULT 'Medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own tickets" ON tickets FOR ALL USING (requester_id = auth.uid());
CREATE POLICY "Admins manage all tickets" ON tickets FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

-- 11. Visitor Management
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
CREATE POLICY "Admins manage visitors" ON visitors FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
CREATE POLICY "Hosts view their visitors" ON visitors FOR SELECT USING (host_id = auth.uid());

-- 12. Employee Training / LMS
CREATE TABLE IF NOT EXISTS courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone views courses" ON courses FOR SELECT USING (true);
CREATE POLICY "Admins manage courses" ON courses FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

CREATE TABLE IF NOT EXISTS user_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    course_id UUID REFERENCES courses(id),
    status TEXT DEFAULT 'Not Started',
    progress INT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE user_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own progress" ON user_courses FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Admins view all progress" ON user_courses FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

-- 13. Polls & Surveys
CREATE TABLE IF NOT EXISTS polls (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of strings
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone views active polls" ON polls FOR SELECT USING (is_active = true);
CREATE POLICY "Admins manage polls" ON polls FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);

CREATE TABLE IF NOT EXISTS poll_votes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    poll_id UUID REFERENCES polls(id),
    user_id UUID REFERENCES auth.users(id),
    option_index INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(poll_id, user_id)
);
ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users vote once" ON poll_votes FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Everyone views votes" ON poll_votes FOR SELECT USING (true);

-- 14. Timesheets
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
CREATE POLICY "Users manage own timesheets" ON timesheets FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Admins view all timesheets" ON timesheets FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin')
);
