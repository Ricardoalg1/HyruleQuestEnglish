create table public.hyrule_wiki_articles (
slug text primary key, title text not null, summary text not null default '',
content jsonb not null default '[]'::jsonb check(jsonb_typeof(content)='array'),
category text not null default 'Enciclopedia', branch text not null default '',
games text[] not null default '{}', source_url text not null,
license text not null, content_hash text not null, approved boolean not null default false,
updated_at timestamptz not null default now(),
search_vector tsvector generated always as (to_tsvector('english'::regconfig,title||' '||summary||' '||content::text)) stored
);
create index hyrule_wiki_fts on public.hyrule_wiki_articles using gin(search_vector);
create index hyrule_wiki_category on public.hyrule_wiki_articles(category,branch,title);
create index hyrule_wiki_games on public.hyrule_wiki_articles using gin(games);
create table public.hyrule_wiki_assets (
sha256 text primary key, object_path text unique not null, mime text not null, bytes bigint not null check(bytes>=0),
source_url text, license text, approved boolean not null default false);
create table public.hyrule_wiki_article_assets (
slug text references public.hyrule_wiki_articles(slug) on delete cascade,
sha256 text references public.hyrule_wiki_assets(sha256), alt text not null default '', primary key(slug,sha256));
create table public.hyrule_wiki_aliases (
alias text not null, slug text references public.hyrule_wiki_articles(slug) on delete cascade, primary key(alias,slug));
alter table public.hyrule_wiki_articles enable row level security;
alter table public.hyrule_wiki_assets enable row level security;
alter table public.hyrule_wiki_article_assets enable row level security;
alter table public.hyrule_wiki_aliases enable row level security;
revoke all on public.hyrule_wiki_articles,public.hyrule_wiki_assets,public.hyrule_wiki_article_assets,public.hyrule_wiki_aliases from anon,authenticated;
grant select on public.hyrule_wiki_articles,public.hyrule_wiki_assets,public.hyrule_wiki_article_assets,public.hyrule_wiki_aliases to anon,authenticated;
grant all on public.hyrule_wiki_articles,public.hyrule_wiki_assets,public.hyrule_wiki_article_assets,public.hyrule_wiki_aliases to service_role;
create policy wiki_read_approved on public.hyrule_wiki_articles for select to anon,authenticated using(approved);
create policy wiki_assets_read_approved on public.hyrule_wiki_assets for select to anon,authenticated using(approved);
create policy wiki_article_assets_read on public.hyrule_wiki_article_assets for select to anon,authenticated using(exists(select 1 from public.hyrule_wiki_articles a where a.slug=hyrule_wiki_article_assets.slug and a.approved) and exists(select 1 from public.hyrule_wiki_assets a where a.sha256=hyrule_wiki_article_assets.sha256 and a.approved));
create policy wiki_aliases_read on public.hyrule_wiki_aliases for select to anon,authenticated using(exists(select 1 from public.hyrule_wiki_articles a where a.slug=hyrule_wiki_aliases.slug and a.approved));
insert into storage.buckets(id,name,public) values('hyrule-wiki','hyrule-wiki',false) on conflict(id) do nothing;
