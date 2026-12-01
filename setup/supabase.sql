-- LatticeWorks storefront catalog and public product-image bucket.
create table if not exists public.store_content (
  id text primary key check (id = 'main'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.store_content (id, content)
values ('main', '[
  {"id":"fidgets","title":"Fidgets","kicker":"01","blurb":"Pocket-sized, desk-friendly prints made to keep your hands busy.","groups":[{"title":"Featured","products":[{"id":"infinity-cube","name":"Infinity cube","description":"A compact folding fidget with a satisfying flip.","price":1.5,"image":"infinity-cube.png","max":5},{"id":"spiral-fidget","name":"Spiral fidget","description":"A smooth, twistable desk companion.","price":2,"image":"spiral-fidget.png","max":5},{"id":"chainmail","name":"Chainmail fidget","description":"A flexible linked-print fidget.","price":3,"image":"chainmail.png","max":5}]}]},
  {"id":"desk-toys","title":"Desk toys","kicker":"02","blurb":"Small prints for your workspace, shelf, or collection.","groups":[{"title":"Made to order","products":[{"id":"desk-organizer","name":"Mini desk organizer","description":"A compact organizer for small everyday items.","price":4,"max":5},{"id":"cable-keeper","name":"Cable keeper set","description":"A simple set to keep charging cables tidy.","price":2,"max":5}]}]}
]'::jsonb)
on conflict (id) do nothing;

alter table public.store_content enable row level security;
drop policy if exists "Catalog is publicly readable" on public.store_content;
create policy "Catalog is publicly readable" on public.store_content for select using (true);
drop policy if exists "Authenticated admins can update catalog" on public.store_content;
create policy "Authenticated admins can update catalog" on public.store_content for update to authenticated using (true) with check (true);

grant select on public.store_content to anon, authenticated;
grant update on public.store_content to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880;

drop policy if exists "Product images are publicly viewable" on storage.objects;
create policy "Product images are publicly viewable" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "Authenticated admins can upload product images" on storage.objects;
create policy "Authenticated admins can upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
drop policy if exists "Authenticated admins can update product images" on storage.objects;
create policy "Authenticated admins can update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images') with check (bucket_id = 'product-images');
