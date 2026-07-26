-- Run this in your Supabase SQL Editor
ALTER TABLE profiles 
ADD COLUMN is_2fa_verified BOOLEAN DEFAULT FALSE;
