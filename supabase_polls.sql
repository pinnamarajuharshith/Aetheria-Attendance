-- Polls & Surveys Schema

CREATE TABLE IF NOT EXISTS polls (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of strings
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE polls ENABLE ROW LEVEL SECURITY;

-- Everyone views active polls
CREATE POLICY "Everyone views active polls" ON polls
    FOR SELECT
    USING (is_active = true);

-- Admins manage polls
CREATE POLICY "Admins manage polls" ON polls
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));


CREATE TABLE IF NOT EXISTS poll_votes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    poll_id UUID REFERENCES polls(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),
    option_index INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(poll_id, user_id)
);

ALTER TABLE poll_votes ENABLE ROW LEVEL SECURITY;

-- Users vote once
CREATE POLICY "Users vote once" ON poll_votes
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Everyone views votes (to see results)
CREATE POLICY "Everyone views votes" ON poll_votes
    FOR SELECT
    USING (true);
