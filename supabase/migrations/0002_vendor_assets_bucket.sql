insert into storage.buckets (id, name, public)
values ('vendor-assets', 'vendor-assets', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public can read vendor assets" on storage.objects;
create policy "Public can read vendor assets"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'vendor-assets');

drop policy if exists "Authenticated users can upload vendor assets" on storage.objects;
create policy "Authenticated users can upload vendor assets"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'vendor-assets');

drop policy if exists "Authenticated users can update vendor assets" on storage.objects;
create policy "Authenticated users can update vendor assets"
on storage.objects
for update
to authenticated
using (bucket_id = 'vendor-assets')
with check (bucket_id = 'vendor-assets');

drop policy if exists "Authenticated users can delete vendor assets" on storage.objects;
create policy "Authenticated users can delete vendor assets"
on storage.objects
for delete
to authenticated
using (bucket_id = 'vendor-assets');
123456