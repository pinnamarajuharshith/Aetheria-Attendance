-- Run these commands in your Supabase SQL Editor

-- 1. Enable Profile Pictures
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 2. Enable Payroll & Tax Details
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tax_percentage NUMERIC DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS bank_account_no TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ifsc_code TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS pan_card_no TEXT;

-- 3. Create Attendance Correction Table
CREATE TABLE IF NOT EXISTS attendance_corrections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT NOT NULL, -- Links to profiles.email
  date DATE NOT NULL,
  original_check_in TIMESTAMP WITH TIME ZONE,
  original_check_out TIMESTAMP WITH TIME ZONE,
  requested_check_in TIMESTAMP WITH TIME ZONE,
  requested_check_out TIMESTAMP WITH TIME ZONE,
  reason TEXT,
  status TEXT DEFAULT 'Pending', -- Pending, Approved, Rejected
  admin_remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE attendance_corrections ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see their own requests
CREATE POLICY "Users can view own corrections" ON attendance_corrections
  FOR SELECT USING (auth.uid()::text = user_id OR user_id = current_user);

-- Policy: Users can insert their own requests
CREATE POLICY "Users can create corrections" ON attendance_corrections
  FOR INSERT WITH CHECK (auth.uid()::text = user_id OR user_id = current_user);

-- Policy: Admins can view all (Simplified for now, assumes Admin has access)
CREATE POLICY "Admins can view all corrections" ON attendance_corrections
  FOR ALL USING (true);
