create table if not exists public.template_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  preset jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(user_id, name)
);

alter table public.template_presets enable row level security;

drop policy if exists "Users can read their own template presets" on public.template_presets;
create policy "Users can read their own template presets"
  on public.template_presets
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own template presets" on public.template_presets;
create policy "Users can insert their own template presets"
  on public.template_presets
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own template presets" on public.template_presets;
create policy "Users can update their own template presets"
  on public.template_presets
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own template presets" on public.template_presets;
create policy "Users can delete their own template presets"
  on public.template_presets
  for delete
  using (auth.uid() = user_id);

create or replace function public.set_template_presets_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists template_presets_set_updated_at on public.template_presets;
create trigger template_presets_set_updated_at
before update on public.template_presets
for each row
execute function public.set_template_presets_updated_at();
