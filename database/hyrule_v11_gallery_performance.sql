-- Hyrule Wiki v11 gallery performance and publication state.
-- The gallery now queries relations by asset hash on demand instead of loading
-- all 122,630 article/asset relations at startup.

create index if not exists hyrule_wiki_article_assets_sha_slug
on public.hyrule_wiki_article_assets (sha256, slug);

update public.hyrule_wiki_assets
set approved = true
where approved = false;
