/*
# Leave Management System Schema

1. New Tables
- `profiles`: Extends auth.users with role (employee/admin) and leave balance
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, unique, not null)
  - `full_name` (text, not null)
  - `role` (text, not null - 'employee' or 'admin')
  - `leave_balance` (integer, default 20 - annual leave days)
  - `created_at` (timestamptz)

- `leave_requests`: Leave applications from employees
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles, not null)
  - `start_date` (date, not null)
  - `end_date` (date, not null)
  - `leave_type` (text, not null - 'annual', 'sick', 'personal')
  - `reason` (text)
  - `status` (text, default 'pending' - 'pending', 'approved', 'rejected')
  - ` reviewed_by` (uuid, references profiles - admin who reviewed)
  - `reviewed_at` (timestamptz)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on all tables
- Employees can only see and manage their own data
- Admins can see all leave requests and approve/reject them
- Admins can view all employee profiles

3. Important Notes
- User role determines dashboard access
- Leave balance tracks available days per employee
- Status transitions: PENDING → APPROVED or REJECTED
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
  leave_balance integer NOT NULL DEFAULT 20,
  created_at timestamptz DEFAULT now()
);

-- Create leave_requests table
CREATE TABLE IF NOT EXISTS leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  leave_type text NOT NULL DEFAULT 'annual' CHECK (leave_type IN ('annual', 'sick', 'personal')),
  reason text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;

-- Profiles policies
-- All authenticated users can read profiles (needed for admin view and employee names)
DROP POLICY IF EXISTS "authenticated_read_profiles" ON profiles;
CREATE POLICY "authenticated_read_profiles" ON profiles FOR SELECT
  TO authenticated USING (true);

-- Users can update their own profile
DROP POLICY IF EXISTS "users_update_own_profile" ON profiles;
CREATE POLICY "users_update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Users insert their own profile on signup
DROP POLICY IF EXISTS "users_insert_own_profile" ON profiles;
CREATE POLICY "users_insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

-- Leave requests policies
-- Employees can read their own requests, admins can read all
DROP POLICY IF EXISTS "read_leave_requests" ON leave_requests;
CREATE POLICY "read_leave_requests" ON leave_requests FOR SELECT
  TO authenticated USING (
    auth.uid() = user_id 
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Employees can insert their own requests
DROP POLICY IF EXISTS "insert_own_leave_requests" ON leave_requests;
CREATE POLICY "insert_own_leave_requests" ON leave_requests FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Admins can update (approve/reject) any request
DROP POLICY IF EXISTS "admin_update_leave_requests" ON leave_requests;
CREATE POLICY "admin_update_leave_requests" ON leave_requests FOR UPDATE
  TO authenticated 
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_leave_requests_user_id ON leave_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);