DROP POLICY "Staff can read client Excel uploads" ON storage.objects;
DROP POLICY "Staff can upload client Excel files" ON storage.objects;

CREATE POLICY "Staff can read client Excel uploads"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'client-excel-uploads'
  AND (
    public.has_role('admin')
    OR (
      public.has_role('employee')
      AND EXISTS (
        SELECT 1
        FROM public.clients AS client
        WHERE client.id::text = split_part(storage.objects.name, '/', 1)
          AND (client.assigned_to IS NULL OR client.assigned_to = auth.uid())
      )
    )
  )
);

CREATE POLICY "Staff can upload client Excel files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'client-excel-uploads'
  AND split_part(storage.objects.name, '/', 3) <> ''
  AND split_part(storage.objects.name, '/', 4) = ''
  AND (
    public.has_role('admin')
    OR (
      public.has_role('employee')
      AND split_part(storage.objects.name, '/', 2) = auth.uid()::text
      AND EXISTS (
        SELECT 1
        FROM public.clients AS client
        WHERE client.id::text = split_part(storage.objects.name, '/', 1)
          AND (client.assigned_to IS NULL OR client.assigned_to = auth.uid())
      )
    )
  )
);