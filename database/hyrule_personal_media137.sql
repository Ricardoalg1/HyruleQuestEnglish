-- Hyrule English Quest v10.36.12
-- Applied to Supabase project gfuhbsorsvhbilijkixu.
-- Private user-owned large media files and independent PDF annotations.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('hyrule-private-media','hyrule-private-media',false,52428800,
        array['audio/mpeg','audio/mp3','application/pdf']::text[])
on conflict (id) do update set public=false,
 file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;

create table if not exists public.hyrule_personal_media(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check(kind in ('audio','pdf')),
  title text not null check(char_length(title) between 1 and 250),
  storage_path text not null unique,
  mime text not null check(mime in ('audio/mpeg','audio/mp3','application/pdf')),
  bytes bigint not null check(bytes>0 and bytes<=52428800),
  created_at timestamptz not null default now()
);
create index if not exists hyrule_personal_media_owner_idx
 on public.hyrule_personal_media(user_id,created_at desc);
alter table public.hyrule_personal_media enable row level security;
drop policy if exists library_owner_select on public.hyrule_personal_media;
create policy library_owner_select on public.hyrule_personal_media
 for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists library_owner_insert on public.hyrule_personal_media;
create policy library_owner_insert on public.hyrule_personal_media
 for insert to authenticated with check(
 user_id=(select auth.uid()) and split_part(storage_path,'/',1)=(select auth.uid())::text);
drop policy if exists library_owner_delete on public.hyrule_personal_media;
create policy library_owner_delete on public.hyrule_personal_media
 for delete to authenticated using(user_id=(select auth.uid()));
grant select,insert,delete on public.hyrule_personal_media to authenticated;

create table if not exists public.hyrule_personal_annotations(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  media_id uuid not null references public.hyrule_personal_media(id) on delete cascade,
  page_number integer not null check(page_number between 1 and 100000),
  selected_text text not null default '',
  rects jsonb not null default '[]'::jsonb,
  note text not null default '',
  color text not null default '#e6c873',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hyrule_annotations_owner_doc_idx
 on public.hyrule_personal_annotations(user_id,media_id,page_number);
alter table public.hyrule_personal_annotations enable row level security;
drop policy if exists annotations_owner_select on public.hyrule_personal_annotations;
create policy annotations_owner_select on public.hyrule_personal_annotations
 for select to authenticated using(user_id=(select auth.uid()) and
 exists(select 1 from public.hyrule_personal_media m where m.id=media_id and m.user_id=(select auth.uid())));
drop policy if exists annotations_owner_insert on public.hyrule_personal_annotations;
create policy annotations_owner_insert on public.hyrule_personal_annotations
 for insert to authenticated with check(user_id=(select auth.uid()) and
 exists(select 1 from public.hyrule_personal_media m where m.id=media_id and m.user_id=(select auth.uid())));
drop policy if exists annotations_owner_update on public.hyrule_personal_annotations;
create policy annotations_owner_update on public.hyrule_personal_annotations
 for update to authenticated using(user_id=(select auth.uid()))
 with check(user_id=(select auth.uid()) and
 exists(select 1 from public.hyrule_personal_media m where m.id=media_id and m.user_id=(select auth.uid())));
drop policy if exists annotations_owner_delete on public.hyrule_personal_annotations;
create policy annotations_owner_delete on public.hyrule_personal_annotations
 for delete to authenticated using(user_id=(select auth.uid()));
grant select,insert,update,delete on public.hyrule_personal_annotations to authenticated;

-- Never grant anonymous file access. Folder root equals the authenticated user id.
drop policy if exists hyrule_personal_media_storage_select on storage.objects;
create policy hyrule_personal_media_storage_select on storage.objects
 for select to authenticated using(bucket_id='hyrule-private-media'
 and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists hyrule_personal_media_storage_insert on storage.objects;
create policy hyrule_personal_media_storage_insert on storage.objects
 for insert to authenticated with check(bucket_id='hyrule-private-media'
 and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists hyrule_personal_media_storage_delete on storage.objects;
create policy hyrule_personal_media_storage_delete on storage.objects
 for delete to authenticated using(bucket_id='hyrule-private-media'
 and (storage.foldername(name))[1]=(select auth.uid())::text);
