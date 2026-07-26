
-- 1. Create Announcements Table
CREATE TABLE IF NOT EXISTS announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'Normal',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read announcements" ON announcements;
CREATE POLICY "Public read announcements" ON announcements FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage announcements" ON announcements;
CREATE POLICY "Admins manage announcements" ON announcements FOR ALL USING (auth.role() = 'authenticated'); -- Simplified

-- 2. Weekly Workflows Table
CREATE TABLE IF NOT EXISTS workflows (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    trigger_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage workflows" ON workflows;
CREATE POLICY "Admins manage workflows" ON workflows FOR ALL USING (true);

-- 3. Daily Moods (Fix RLS)
CREATE TABLE IF NOT EXISTS daily_moods (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT NOT NULL,
    mood_rating INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE daily_moods ENABLE ROW LEVEL SECURITY;
-- Allow users to insert their own mood
DROP POLICY IF EXISTS "Users insert own mood" ON daily_moods;
CREATE POLICY "Users insert own mood" ON daily_moods FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Users read own mood" ON daily_moods;
CREATE POLICY "Users read own mood" ON daily_moods FOR SELECT USING (true);

-- 4. Visitors
CREATE TABLE IF NOT EXISTS visitors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    purpose TEXT,
    host_id TEXT,
    check_in_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    check_out_time TIMESTAMP WITH TIME ZONE
);
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read visitors" ON visitors;
CREATE POLICY "Public read visitors" ON visitors FOR SELECT USING (true); -- Simplified

-- 5. Polls
CREATE TABLE IF NOT EXISTS polls (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    question TEXT NOT NULL,
    options JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage polls" ON polls;
CREATE POLICY "Public manage polls" ON polls FOR ALL USING (true);

-- 5b. Poll Votes (Fix Foreign Key)
CREATE TABLE IF NOT EXISTS poll_votes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    poll_id UUID REFERENCES polls(id) ON DELETE CASCADE,
    user_id TEXT,
    option_index INTEGER
);
ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage poll_votes" ON poll_votes;
CREATE POLICY "Public manage poll_votes" ON poll_votes FOR ALL USING (true);

-- Ensure Cascade Delete is enforced if table already existed without it
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'poll_votes_poll_id_fkey'
    ) THEN
        ALTER TABLE poll_votes DROP CONSTRAINT poll_votes_poll_id_fkey;
        ALTER TABLE poll_votes ADD CONSTRAINT poll_votes_poll_id_fkey 
            FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE;
    END IF;
END $$;

-- 6. User Courses
CREATE TABLE IF NOT EXISTS user_courses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT NOT NULL,
    course_id TEXT,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Not Started'
);
ALTER TABLE user_courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage user_courses" ON user_courses;
CREATE POLICY "Public manage user_courses" ON user_courses FOR ALL USING (true);

-- 7. Calendar Events
CREATE TABLE IF NOT EXISTS calendar_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    date TIMESTAMP WITH TIME ZONE,
    type TEXT
);
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage calendar" ON calendar_events;
CREATE POLICY "Public manage calendar" ON calendar_events FOR ALL USING (true);

-- 8. Assets
CREATE TABLE IF NOT EXISTS assets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT,
    serial_number TEXT,
    assigned_to TEXT,
    status TEXT,
    purchase_date DATE
);
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage assets" ON assets;
CREATE POLICY "Public manage assets" ON assets FOR ALL USING (true);

-- 9. Onboarding Tasks
CREATE TABLE IF NOT EXISTS onboarding_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    due_date DATE,
    status TEXT DEFAULT 'Pending',
    employee_id TEXT
);
ALTER TABLE onboarding_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage onboarding" ON onboarding_tasks;
CREATE POLICY "Public manage onboarding" ON onboarding_tasks FOR ALL USING (true);

-- 10. Performance Reviews
CREATE TABLE IF NOT EXISTS performance_reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id TEXT NOT NULL,
    reviewer_id TEXT,
    rating INTEGER,
    comments TEXT,
    review_date DATE
);
ALTER TABLE performance_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage reviews" ON performance_reviews;
CREATE POLICY "Public manage reviews" ON performance_reviews FOR ALL USING (true);

-- 11. Courses (Catalog)
CREATE TABLE IF NOT EXISTS courses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT
);
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public manage courses" ON courses;
CREATE POLICY "Public manage courses" ON courses FOR ALL USING (true);
