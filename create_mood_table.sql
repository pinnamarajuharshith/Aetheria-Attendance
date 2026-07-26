-- Create daily_moods table
CREATE TABLE IF NOT EXISTS public.daily_moods (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT NOT NULL, -- references profiles.email
    mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5),
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.daily_moods ENABLE ROW LEVEL SECURITY;

-- Policies
-- Users can insert their own mood
CREATE POLICY "Users can insert their own mood" ON public.daily_moods
    FOR INSERT WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.email', true));

-- Users can view their own moods
CREATE POLICY "Users can view their own moods" ON public.daily_moods
    FOR SELECT USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.email', true));

-- Admins can view all moods
CREATE POLICY "Admins can view all moods" ON public.daily_moods
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'Super Admin'
        )
    );
