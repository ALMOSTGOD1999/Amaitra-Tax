CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  job_title text NOT NULL DEFAULT '',
  department text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  qualification text NOT NULL DEFAULT '',
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  professional_summary text NOT NULL DEFAULT '',
  avatar_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees can read their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (user_id = (select auth.uid()) AND (select public.has_role('employee')));

CREATE POLICY "Employees can create their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role('employee')));

CREATE POLICY "Employees can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (user_id = (select auth.uid()) AND (select public.has_role('employee')))
WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role('employee')));