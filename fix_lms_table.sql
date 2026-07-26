-- Drop and recreate user_courses to ensure user_id is TEXT (to match email)
DROP TABLE IF EXISTS public.user_courses;

CREATE TABLE public.user_courses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL, -- Email
    course_id TEXT NOT NULL, -- UUID string
    progress NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'Enrolled',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to user_courses" ON public.user_courses FOR ALL USING (true);
