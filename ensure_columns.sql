-- Run this in your Supabase SQL Editor to ensure all required fields exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_2fa_verified BOOLEAN DEFAULT FALSE;
