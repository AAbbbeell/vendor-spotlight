create table if not exists public.template_layout_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  text_layers jsonb not null default '[]'::jsonb,
  image_layers jsonb not null default '[]'::jsonb,
  template_image_data_url text,
  template_image_name text,
  template_image_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create or replace function public.set_template_layout_presets_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists template_layout_presets_updated_at on public.template_layout_presets;
create trigger template_layout_presets_updated_at
before update on public.template_layout_presets
for each row
execute function public.set_template_layout_presets_updated_at();

alter table public.template_layout_presets enable row level security;

drop policy if exists "Users can read own template presets" on public.template_layout_presets;
create policy "Users can read own template presets"
on public.template_layout_presets
for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own template presets" on public.template_layout_presets;
create policy "Users can insert own template presets"
on public.template_layout_presets
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update own template presets" on public.template_layout_presets;
create policy "Users can update own template presets"
on public.template_layout_presets
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own template presets" on public.template_layout_presets;
create policy "Users can delete own template presets"
on public.template_layout_presets
for delete
using (auth.uid() = user_id);
12355