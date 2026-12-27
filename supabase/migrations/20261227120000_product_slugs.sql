-- Readable product URLs: /products/rimless-wall-hung-wc instead of the product id.
-- Run once in the Supabase SQL editor before deploying the code that uses slugs.

alter table public.products add column if not exists slug text;

-- Backfill from product names, using the same rule as toSlug() in lib/utils.ts:
-- lowercase, runs of anything other than a-z and 0-9 become "-", no leading or
-- trailing "-". Products with the same name get -2, -3 ... in creation order.
with base as (
  select
    id,
    created_at,
    coalesce(nullif(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), ''), 'product') as slug
  from public.products
  where slug is null
),
numbered as (
  select id, slug, row_number() over (partition by slug order by created_at, id) as n
  from base
)
update public.products as p
set slug = case when numbered.n = 1 then numbered.slug else numbered.slug || '-' || numbered.n end
from numbered
where p.id = numbered.id;

create unique index if not exists products_slug_key on public.products (slug);
