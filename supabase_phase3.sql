-- Phase 3: Payroll & Travel Claims Enhancements

-- 1. Update Claims Table
-- Add columns for amount, status, and payment tracking
ALTER TABLE claims ADD COLUMN IF NOT EXISTS user_id TEXT; -- Ensure user_id exists for RLS
ALTER TABLE claims ADD COLUMN IF NOT EXISTS amount NUMERIC DEFAULT 0;
ALTER TABLE claims ADD COLUMN IF NOT EXISTS approved_amount NUMERIC DEFAULT 0;
ALTER TABLE claims ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Pending'; -- Pending, Approved, Rejected
ALTER TABLE claims ADD COLUMN IF NOT EXISTS is_cleared BOOLEAN DEFAULT FALSE; -- False = Add to Payslip, True = Paid Externally
ALTER TABLE claims ADD COLUMN IF NOT EXISTS admin_remarks TEXT;

-- 2. Create Payroll Adjustments Table
-- Stores monthly bonuses and deductions for each user
CREATE TABLE IF NOT EXISTS payroll_adjustments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id TEXT NOT NULL, -- Links to profiles.email
  month TEXT NOT NULL, -- Format: 'YYYY-MM'
  bonus NUMERIC DEFAULT 0,
  deduction NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, month) -- One record per user per month
);

-- Enable RLS
ALTER TABLE payroll_adjustments ENABLE ROW LEVEL SECURITY;

-- Policies for Payroll Adjustments
-- Admins can do everything
CREATE POLICY "Admins can manage payroll adjustments" ON payroll_adjustments
  FOR ALL USING (true);

-- Users can view their own adjustments
CREATE POLICY "Users can view own adjustments" ON payroll_adjustments
  FOR SELECT USING ((auth.jwt() ->> 'email') = user_id);

-- 3. Fix Claims RLS (Ensure email check is used)
DROP POLICY IF EXISTS "Users can read own claims" ON claims;
DROP POLICY IF EXISTS "Users can create claims" ON claims;

CREATE POLICY "Users can read own claims" ON claims
  FOR SELECT USING ((auth.jwt() ->> 'email') = user_id);

CREATE POLICY "Users can create claims" ON claims
  FOR INSERT WITH CHECK ((auth.jwt() ->> 'email') = user_id);

CREATE POLICY "Admins can manage all claims" ON claims
  FOR ALL USING (true);
