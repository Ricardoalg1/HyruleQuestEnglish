create policy hyrule_wiki_approved_objects on storage.objects for select to anon, authenticated using (
bucket_id='hyrule-wiki' and (
exists (select 1 from public.hyrule_wiki_articles a where a.approved and a.body_path=storage.objects.name)
or exists (select 1 from public.hyrule_wiki_assets a where a.approved and a.object_path=storage.objects.name)
));