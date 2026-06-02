/*
  # Fix RLS Policies — Remove Recursive Profile Checks

  ## Problem
  Policies on jobs/profiles/applications that check admin role by querying the profiles
  table inside the policy itself cause recursive evaluation and errors when the user is
  authenticated. This broke:
    - Job listing for logged-in users
    - Profile fetch (admin panel not appearing)

  ## Fix
  1. Create a `get_is_admin()` SECURITY DEFINER function that reads profiles bypassing RLS
  2. Replace all inline `EXISTS (SELECT 1 FROM profiles …)` admin checks with this function
  3. Drop and recreate affected policies
*/

-- Helper function that checks admin role without triggering RLS recursion
CREATE OR REPLACE FUNCTION get_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (SELECT role = 'admin' FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

-- ============================================================
-- PROFILES — drop recursive admin policies, replace with function
-- ============================================================
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (get_is_admin());

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (get_is_admin())
  WITH CHECK (get_is_admin());

-- ============================================================
-- JOBS — drop recursive admin policies, replace with function
-- ============================================================
DROP POLICY IF EXISTS "Admins can read all jobs" ON jobs;
DROP POLICY IF EXISTS "Admins can insert jobs" ON jobs;
DROP POLICY IF EXISTS "Admins can update jobs" ON jobs;
DROP POLICY IF EXISTS "Admins can delete jobs" ON jobs;

CREATE POLICY "Admins can read all jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (get_is_admin());

CREATE POLICY "Admins can insert jobs"
  ON jobs FOR INSERT
  TO authenticated
  WITH CHECK (get_is_admin());

CREATE POLICY "Admins can update jobs"
  ON jobs FOR UPDATE
  TO authenticated
  USING (get_is_admin())
  WITH CHECK (get_is_admin());

CREATE POLICY "Admins can delete jobs"
  ON jobs FOR DELETE
  TO authenticated
  USING (get_is_admin());

-- ============================================================
-- APPLICATIONS — drop recursive admin policies, replace with function
-- ============================================================
DROP POLICY IF EXISTS "Admins can read all applications" ON applications;
DROP POLICY IF EXISTS "Admins can update applications" ON applications;

CREATE POLICY "Admins can read all applications"
  ON applications FOR SELECT
  TO authenticated
  USING (get_is_admin());

CREATE POLICY "Admins can update applications"
  ON applications FOR UPDATE
  TO authenticated
  USING (get_is_admin())
  WITH CHECK (get_is_admin());
