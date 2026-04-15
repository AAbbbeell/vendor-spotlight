alter table public.template_presets
  alter column user_id drop not null;

drop policy if exists "Users can read their own template presets" on public.template_presets;
drop policy if exists "Users can insert their own template presets" on public.template_presets;
drop policy if exists "Users can update their own template presets" on public.template_presets;
drop policy if exists "Users can delete their own template presets" on public.template_presets;

alter table public.template_presets
  drop constraint if exists template_presets_user_id_name_key;

-- Preserve one existing row per name before adding global unique constraint.
delete from public.template_presets a
using public.template_presets b
where a.id < b.id and a.name = b.name;

alter table public.template_presets
  add constraint template_presets_name_key unique (name);

create policy "Authenticated can read template presets"
  on public.template_presets
  for select
  using (auth.role() = 'authenticated');

create policy "Authenticated can insert template presets"
  on public.template_presets
  for insert
  with check (auth.role() = 'authenticated');

create policy "Authenticated can update template presets"
  on public.template_presets
  for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can delete template presets"
  on public.template_presets
  for delete
  using (auth.role() = 'authenticated');
