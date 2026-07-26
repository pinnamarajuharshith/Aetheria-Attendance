-- Create Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_read BOOLEAN DEFAULT FALSE
);

-- Enable RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can read their own messages" ON messages
  FOR SELECT USING (
    (auth.jwt() ->> 'email') = sender_id OR 
    (auth.jwt() ->> 'email') = receiver_id
  );

CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (
    (auth.jwt() ->> 'email') = sender_id
  );

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
