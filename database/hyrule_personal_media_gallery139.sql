-- Applied 2026-12-15 to project gfuhbsorsvhbilijkixu.
-- Allow private user-owned screenshots and gameplay videos alongside MP3/PDF.
-- Existing bucket policies continue limiting objects to auth.uid() prefix.
ALTER TABLE public.hyrule_personal_media
 DROP CONSTRAINT IF EXISTS hyrule_personal_media_kind_check;
ALTER TABLE public.hyrule_personal_media
 ADD CONSTRAINT hyrule_personal_media_kind_check
 CHECK(kind IN ('audio','pdf','image','video'));

ALTER TABLE public.hyrule_personal_media
 DROP CONSTRAINT IF EXISTS hyrule_personal_media_mime_check;
ALTER TABLE public.hyrule_personal_media
 ADD CONSTRAINT hyrule_personal_media_mime_check
 CHECK(mime IN ('audio/mpeg','audio/mp3','application/pdf',
  'image/jpeg','image/png','image/webp','image/gif','image/avif',
  'video/mp4','video/webm','video/quicktime'));

UPDATE storage.buckets
 SET public=false,
 file_size_limit=52428800,
 allowed_mime_types=ARRAY[
  'audio/mpeg','audio/mp3','application/pdf',
  'image/jpeg','image/png','image/webp','image/gif','image/avif',
  'video/mp4','video/webm','video/quicktime'
 ]::text[]
 WHERE id='hyrule-private-media';
