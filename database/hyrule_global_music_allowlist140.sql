-- Playlist allowlist schema for opt-in global MP3 playback.
-- Note: selected track IDs and private object paths are intentionally not committed.
-- The administrator populates this table with explicitly approved titles.
CREATE TABLE IF NOT EXISTS public.hyrule_global_music (
 id uuid PRIMARY KEY REFERENCES public.hyrule_personal_media(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(length(title) BETWEEN 1 AND 250),
 storage_path text NOT NULL UNIQUE CHECK(storage_path LIKE '%/audio/%.mp3'),
 sort_order integer NOT NULL DEFAULT 0,
 enabled boolean NOT NULL DEFAULT true,
 added_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.hyrule_global_music ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.hyrule_global_music FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.hyrule_global_music TO anon, authenticated;

DROP POLICY IF EXISTS hyrule_global_music_read ON public.hyrule_global_music;
CREATE POLICY hyrule_global_music_read ON public.hyrule_global_music
 FOR SELECT TO anon, authenticated USING (enabled = true);

-- Keep bucket private. Only allow clients to sign/download selected tracks.
DROP POLICY IF EXISTS hyrule_global_music_storage_read ON storage.objects;
CREATE POLICY hyrule_global_music_storage_read ON storage.objects
 FOR SELECT TO anon, authenticated USING (
  bucket_id = 'hyrule-private-media'
  AND EXISTS (
   SELECT 1 FROM public.hyrule_global_music gm
   WHERE gm.storage_path = name AND gm.enabled = true
  )
 );
