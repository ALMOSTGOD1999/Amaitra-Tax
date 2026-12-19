CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'employee')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = _role
  );
$$;
REVOKE ALL ON FUNCTION public.has_role(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated;

CREATE POLICY "Users can read their own role and admins can read all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role('admin'));

CREATE POLICY "Invited accounts can enroll as employees"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  (auth.uid() = user_id AND role = 'employee')
  OR public.has_role('admin')
);

CREATE OR REPLACE FUNCTION public.bootstrap_first_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  current_user_id uuid := auth.uid();
BEGIN
  IF current_user_id IS NULL THEN
    RETURN false;
  END IF;

  PERFORM pg_advisory_xact_lock(18543, 97531);

  IF EXISTS (SELECT 1 FROM public.user_roles) THEN
    RETURN false;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (current_user_id, 'admin')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.bootstrap_first_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bootstrap_first_admin() TO authenticated;

CREATE TABLE public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  pan text,
  client_type text NOT NULL DEFAULT 'Individual',
  contact_phone text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  tax_year text NOT NULL DEFAULT '2026-27',
  filing_status text NOT NULL DEFAULT 'Not started',
  annual_income numeric(14, 2) NOT NULL DEFAULT 0,
  loans jsonb NOT NULL DEFAULT '[]'::jsonb,
  properties jsonb NOT NULL DEFAULT '[]'::jsonb,
  family_details text NOT NULL DEFAULT '',
  business_details text NOT NULL DEFAULT '',
  insurance jsonb NOT NULL DEFAULT '[]'::jsonb,
  debts jsonb NOT NULL DEFAULT '[]'::jsonb,
  assigned_to uuid,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE INDEX clients_assigned_to_idx ON public.clients (assigned_to);
CREATE UNIQUE INDEX clients_pan_unique ON public.clients (upper(pan)) WHERE pan IS NOT NULL AND pan <> '';

CREATE POLICY "Staff can read assigned and unassigned clients"
ON public.clients
FOR SELECT
TO authenticated
USING (public.has_role('admin') OR assigned_to = auth.uid() OR assigned_to IS NULL);

CREATE POLICY "Staff can create their own client records"
ON public.clients
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role('admin')
  OR (assigned_to = auth.uid() AND created_by = auth.uid())
);

CREATE POLICY "Staff can update assigned or unassigned clients"
ON public.clients
FOR UPDATE
TO authenticated
USING (public.has_role('admin') OR assigned_to = auth.uid() OR assigned_to IS NULL)
WITH CHECK (public.has_role('admin') OR assigned_to = auth.uid());

CREATE TABLE public.workbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  file_size bigint NOT NULL DEFAULT 0,
  content_type text NOT NULL DEFAULT '',
  uploaded_by uuid NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.workbooks TO authenticated;
GRANT ALL ON public.workbooks TO service_role;
ALTER TABLE public.workbooks ENABLE ROW LEVEL SECURITY;
CREATE INDEX workbooks_uploaded_at_idx ON public.workbooks (uploaded_at DESC);
CREATE POLICY "Only administrators can access workbook records"
ON public.workbooks
FOR ALL
TO authenticated
USING (public.has_role('admin'))
WITH CHECK (public.has_role('admin'));

CREATE POLICY "Only administrators can manage daily workbook files"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'daily-workbooks' AND public.has_role('admin'))
WITH CHECK (bucket_id = 'daily-workbooks' AND public.has_role('admin'));