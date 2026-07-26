
-- Master Schema Fix Script (Updated)
-- Run this to fix ALL missing table/column errors

DO $$
BEGIN
    -- 1. Fix 'workflows'
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'created_at') THEN
        ALTER TABLE workflows ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'description') THEN
        ALTER TABLE workflows ADD COLUMN description TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'title') THEN
        ALTER TABLE workflows ADD COLUMN title TEXT;
    END IF;
     IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'trigger_type') THEN
        ALTER TABLE workflows ADD COLUMN trigger_type TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'steps') THEN
        ALTER TABLE workflows ADD COLUMN steps JSONB DEFAULT '[]'::jsonb;
    END IF;
     IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'workflows' AND column_name = 'is_active') THEN
        ALTER TABLE workflows ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
    END IF;

    -- 2. Fix 'assets'
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'name') THEN
        ALTER TABLE assets ADD COLUMN name TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'type') THEN
        ALTER TABLE assets ADD COLUMN type TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'serial_number') THEN
        ALTER TABLE assets ADD COLUMN serial_number TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'assigned_to') THEN
        ALTER TABLE assets ADD COLUMN assigned_to TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'purchase_date') THEN
        ALTER TABLE assets ADD COLUMN purchase_date DATE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'assets' AND column_name = 'status') THEN
        ALTER TABLE assets ADD COLUMN status TEXT;
    END IF;

    -- 3. Fix 'performance_reviews'
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'rating') THEN
        ALTER TABLE performance_reviews ADD COLUMN rating INTEGER;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'review_date') THEN
        ALTER TABLE performance_reviews ADD COLUMN review_date DATE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'employee_id') THEN
        ALTER TABLE performance_reviews ADD COLUMN employee_id TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'comments') THEN
        ALTER TABLE performance_reviews ADD COLUMN comments TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'goals') THEN
        ALTER TABLE performance_reviews ADD COLUMN goals TEXT;
    END IF;
     IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'performance_reviews' AND column_name = 'reviewer_id') THEN
        ALTER TABLE performance_reviews ADD COLUMN reviewer_id TEXT;
    END IF;


    -- 4. Fix 'calendar_events'
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'calendar_events' AND column_name = 'type') THEN
        ALTER TABLE calendar_events ADD COLUMN type TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'calendar_events' AND column_name = 'date') THEN
        ALTER TABLE calendar_events ADD COLUMN date DATE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'calendar_events' AND column_name = 'title') THEN
        ALTER TABLE calendar_events ADD COLUMN title TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'calendar_events' AND column_name = 'description') THEN
        ALTER TABLE calendar_events ADD COLUMN description TEXT;
    END IF;
    
    -- 5. Fix 'documents'
     IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'uploaded_by') THEN
        ALTER TABLE documents ADD COLUMN uploaded_by TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'size') THEN
        ALTER TABLE documents ADD COLUMN size TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'type') THEN
        ALTER TABLE documents ADD COLUMN type TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'name') THEN
        ALTER TABLE documents ADD COLUMN name TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'url') THEN
        ALTER TABLE documents ADD COLUMN url TEXT;
    END IF;

    -- 6. Fix 'user_courses'
    -- Checks for course_id, user_id, status, progress, completed_at
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_courses' AND column_name = 'course_id') THEN
        ALTER TABLE user_courses ADD COLUMN course_id UUID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_courses' AND column_name = 'user_id') THEN
        ALTER TABLE user_courses ADD COLUMN user_id TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_courses' AND column_name = 'status') THEN
        ALTER TABLE user_courses ADD COLUMN status TEXT DEFAULT 'In Progress';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_courses' AND column_name = 'progress') THEN
        ALTER TABLE user_courses ADD COLUMN progress INTEGER DEFAULT 0;
    END IF;
     IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_courses' AND column_name = 'completed_at') THEN
        ALTER TABLE user_courses ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;
    END IF;

END $$;

-- Force RLS enable on all just in case
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_courses ENABLE ROW LEVEL SECURITY;

-- Grant access to authenticated users for all (Development Mode Simplicity)
-- Note: In production, you'd want tighter controls.
DROP POLICY IF EXISTS "Enable read access for all users" ON public.documents;
create policy "Enable read access for all users" on public.documents for select using (true);

DROP POLICY IF EXISTS "Enable all access for authenticated users" ON public.documents;
create policy "Enable all access for authenticated users" on public.documents for all using (auth.role() = 'authenticated');
