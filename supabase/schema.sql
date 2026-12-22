-- Aura Nest — Supabase PostgreSQL Schema & Storage Setup
-- Run this in your Supabase SQL Editor to provision tables, RLS policies, and the storage bucket.

-- 1. Fixed media slots across Homepage, About, and Contact
create table if not exists public.site_media (
  slot_key text primary key,          -- e.g. 'hero_video', 'host_portrait', 'rounded_reveal_feature'
  section_group text not null,        -- 'hero' | 'editorial' | 'tunnel' | 'story'
  label text not null,                -- Human-readable label shown in /admin
  media_type text default 'image',    -- 'image' | 'video' | 'collection'
  url text not null,
  focal_point text default '50% 50%', -- CSS object-position
  recommended_ratio text not null,    -- e.g. '16:9', '4:5', '3:4'
  caption text,                       -- Optional room/photo label
  items jsonb default '[]'::jsonb,    -- Optional array for multi-item slots (tunnel_cutouts, cropped_strip_photos)
  updated_at timestamptz default now()
);

-- 2. Dynamic hotel rooms / apartments
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  area_sqm integer not null,
  max_guests integer not null,
  has_parking boolean default false,
  nightly_rate_inr integer default 16500,
  location_label text default 'Kala Ghoda · Fort, Mumbai',
  short_description text,
  long_description text,
  features jsonb default '{}'::jsonb, -- 14-row spec table
  cover_image_url text not null,
  cover_focal_point text default '50% 50%',
  gallery jsonb default '[]'::jsonb,  -- Array of { id, url, caption, order, focalPoint }
  display_order integer default 0,
  is_published boolean default true,
  updated_at timestamptz default now()
);

-- 3. Guest Reviews (for Section 12 & /apartments)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null,
  stay_label text default 'Boutique N°1',
  rating numeric(3,2) default 5.00,
  platform text not null,             -- 'Booking.com' | 'Airbnb' | 'Google'
  quote text not null,
  stay_date text,
  is_featured boolean default true,
  display_order integer default 0
);

-- 4. Editable Site Texts & Brand Copy
create table if not exists public.site_settings (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 5. Enable Row Level Security (RLS)
alter table public.site_media enable row level security;
alter table public.rooms enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;

-- Public read access
create policy "Public can view site_media"
  on public.site_media for select using (true);

create policy "Public can view published rooms"
  on public.rooms for select using (true);

create policy "Public can view reviews"
  on public.reviews for select using (true);

create policy "Public can view site_settings"
  on public.site_settings for select using (true);

-- Authenticated admin write access
create policy "Authenticated can modify site_media"
  on public.site_media for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can modify rooms"
  on public.rooms for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can modify reviews"
  on public.reviews for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated can modify site_settings"
  on public.site_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 5. Storage bucket for compressed WebP hotel media
insert into storage.buckets (id, name, public)
values ('hotel-assets', 'hotel-assets', true)
on conflict (id) do nothing;

create policy "Public can read hotel-assets"
  on storage.objects for select
  using (bucket_id = 'hotel-assets');

create policy "Authenticated can upload hotel-assets"
  on storage.objects for insert
  with check (bucket_id = 'hotel-assets' and auth.role() = 'authenticated');

create policy "Authenticated can update hotel-assets"
  on storage.objects for update
  using (bucket_id = 'hotel-assets' and auth.role() = 'authenticated');

create policy "Authenticated can delete hotel-assets"
  on storage.objects for delete
  using (bucket_id = 'hotel-assets' and auth.role() = 'authenticated');
