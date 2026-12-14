alter table public.hyrule_wiki_articles
add column if not exists body_path text,
add column if not exists body_bytes bigint check(body_bytes >= 0),
add column if not exists body_sha256 text;
create index if not exists hyrule_wiki_title_lower on public.hyrule_wiki_articles(lower(title));
