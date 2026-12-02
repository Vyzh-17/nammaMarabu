-- Supabase Storage Buckets and Policies

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('product-images', 'product-images', true),
  ('review-images', 'review-images', true),
  ('verification-docs', 'verification-docs', false)
ON CONFLICT (id) DO NOTHING;

-- Public read for public buckets
CREATE POLICY "public_read_avatars" ON storage.objects
  FOR SELECT USING (bucket_id IN ('avatars', 'product-images', 'review-images'));

-- Authenticated users upload into their own user-id folder
CREATE POLICY "authenticated_upload_own_folder" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated_update_own_folder" ON storage.objects
  FOR UPDATE USING (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "authenticated_delete_own_folder" ON storage.objects
  FOR DELETE USING (
    auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private verification documents: only owner or admin can view
CREATE POLICY "verification_docs_owner_or_admin_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-docs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );
