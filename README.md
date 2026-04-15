# Vendor Spotlight

A Vite + React vendor marketplace for The Grand Market 2026. The public site shows featured vendors, category filters, and vendor profiles. The admin route at `/admin` uses Supabase Auth and a `vendors` table for CRUD management.

## Local setup

1. Create a `.env` file with your Supabase credentials.
2. Run `npm install`.
3. Start the app with `npm run dev`.

## Required Supabase env vars

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Suggested `vendors` table

Use the migration in `supabase/migrations/0001_create_vendors.sql` or apply the schema below manually. It uses `text` for the primary key so the seeded vendors and the admin UI can share the same IDs.

```sql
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
	tags jsonb not null default '[]'::jsonb
);
```

After creating the table, add an admin user in Supabase Auth and sign in at `/admin`.

## RLS behavior

The migration allows public reads so the storefront can load vendor data, while inserts, updates, and deletes are limited to authenticated users.

## Image uploads

Apply `supabase/migrations/0002_vendor_assets_bucket.sql` to create the public `vendor-assets` Storage bucket and enable authenticated uploads for banners, logos, gallery images, and videos.

## Template editor presets

Apply `supabase/migrations/0003_template_layout_presets.sql` to enable cross-device template preset persistence per authenticated admin user.
