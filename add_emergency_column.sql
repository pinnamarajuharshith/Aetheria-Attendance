-- Run this in your Supabase SQL Editor
ALTER TABLE profiles 
ADD COLUMN emergency_access_expires_at TIMESTAMPTZ;
