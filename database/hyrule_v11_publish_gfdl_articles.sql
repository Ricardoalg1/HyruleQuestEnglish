-- Publish only article bodies whose imported metadata explicitly declares GFDL 1.3.
-- Assets remain unapproved until each asset has a documented license.
update public.hyrule_wiki_articles
set approved = true, updated_at = now()
where approved = false
  and license ilike '%GNU Free Documentation License 1.3%';
