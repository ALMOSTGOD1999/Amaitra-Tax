CREATE POLICY "Employees can read their own profile photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'employee-profile-photos'
  AND (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  AND array_length(storage.foldername(storage.objects.name), 1) = 1
  AND (select public.has_role('employee'))
);

CREATE POLICY "Employees can upload their own profile photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'employee-profile-photos'
  AND (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  AND array_length(storage.foldername(storage.objects.name), 1) = 1
  AND (select public.has_role('employee'))
);

CREATE POLICY "Employees can update their own profile photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'employee-profile-photos'
  AND (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  AND array_length(storage.foldername(storage.objects.name), 1) = 1
  AND (select public.has_role('employee'))
)
WITH CHECK (
  bucket_id = 'employee-profile-photos'
  AND (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  AND array_length(storage.foldername(storage.objects.name), 1) = 1
  AND (select public.has_role('employee'))
);

CREATE POLICY "Employees can delete their own profile photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'employee-profile-photos'
  AND (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  AND array_length(storage.foldername(storage.objects.name), 1) = 1
  AND (select public.has_role('employee'))
);