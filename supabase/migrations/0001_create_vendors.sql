create extension if not exists pgcrypto;

create table if not exists public.vendors (
  id text primary key,
  slug text unique not null,
  name text not null,
  tagline text not null,
  description text not null,
  category text not null,
  featured boolean not null default false,
  banner text not null,
  logo text not null,
  gallery jsonb not null default '[]'::jsonb,
  videos jsonb not null default '[]'::jsonb,
  phone text not null,
  whatsapp text not null,
  email text not null,
  website text,
  social jsonb not null default '{}'::jsonb,
  location jsonb not null default '{"address":"","lat":0,"lng":0}'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists vendors_set_updated_at on public.vendors;

create trigger vendors_set_updated_at
before update on public.vendors
for each row
execute function public.set_updated_at();

alter table public.vendors enable row level security;

drop policy if exists "Public can read vendors" on public.vendors;
create policy "Public can read vendors"
on public.vendors
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated users can insert vendors" on public.vendors;
create policy "Authenticated users can insert vendors"
on public.vendors
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update vendors" on public.vendors;
create policy "Authenticated users can update vendors"
on public.vendors
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete vendors" on public.vendors;
create policy "Authenticated users can delete vendors"
on public.vendors
for delete
to authenticated
using (true);
