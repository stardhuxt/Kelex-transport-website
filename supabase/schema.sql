-- Kelex Transport Ltd database schema.
-- Run once in the Supabase SQL Editor (or via `supabase db push`) on a fresh project.
-- Safe to re-run: every statement is guarded so it only creates what's missing.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Staff accounts
-- ---------------------------------------------------------------------------
-- One row per person who can sign in. Created automatically the moment
-- someone signs up (see the trigger below). Everyone starts as "staff";
-- promote the first real admin by hand once, e.g.
--   update public.profiles set role = 'admin' where email = 'owner@example.com';
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Small helper so RLS policies below can ask "is the current user staff?"
-- without re-writing the same subquery everywhere.
create or replace function public.is_staff()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Photo library
-- ---------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  alt_text text not null default '',
  caption text,
  rights_confirmed boolean not null default false,
  width int,
  height int,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Homepage sections (hero, why-us, about, gallery, updates, get-involved, ...)
-- "body" holds each section's wording (heading, text, buttons, vision/mission,
-- route pills, and so on) as JSON, so new fields never need a migration.
-- ---------------------------------------------------------------------------
create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('hero', 'impact', 'why_us', 'about', 'gallery', 'updates', 'get_involved', 'text')),
  position int not null default 0,
  published boolean not null default true,
  image_asset_id uuid references public.media_assets (id) on delete set null,
  body jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- "Our numbers": things Kelex has done (a real count) or is working towards (no count yet).
create table if not exists public.metrics (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value numeric,
  unit text,
  period text,
  position int not null default 0
);

-- The six (or however many) "why choose Kelex" boxes.
create table if not exists public.service_highlights (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text not null default '',
  accent text check (accent in ('gold', 'green', 'blue', 'red', 'navy', 'teal')),
  icon text,
  image_asset_id uuid references public.media_assets (id) on delete set null,
  position int not null default 0,
  published boolean not null default true,
  deleted_at timestamptz,
  details text[] not null default '{}'
);

-- Notices and updates (schedule changes, holiday notices, and the like).
create table if not exists public.update_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  category text,
  story_date date,
  image_asset_id uuid references public.media_assets (id) on delete set null,
  published boolean not null default true,
  deleted_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Visitors (the "anon" / publishable key) may only ever read published,
-- non-deleted, rights-confirmed rows. Any signed-in staff account (every row
-- in profiles) can read and write everything.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_sections enable row level security;
alter table public.metrics enable row level security;
alter table public.service_highlights enable row level security;
alter table public.update_items enable row level security;

drop policy if exists "staff read own profile" on public.profiles;
create policy "staff read own profile" on public.profiles for select
  using (auth.uid() = id or public.is_staff());
drop policy if exists "staff manage profiles" on public.profiles;
create policy "staff manage profiles" on public.profiles for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "public read approved media" on public.media_assets;
create policy "public read approved media" on public.media_assets for select
  using (rights_confirmed = true and deleted_at is null);
drop policy if exists "staff manage media" on public.media_assets;
create policy "staff manage media" on public.media_assets for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "public read published sections" on public.site_sections;
create policy "public read published sections" on public.site_sections for select
  using (published = true);
drop policy if exists "staff manage sections" on public.site_sections;
create policy "staff manage sections" on public.site_sections for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "public read metrics" on public.metrics;
create policy "public read metrics" on public.metrics for select using (true);
drop policy if exists "staff manage metrics" on public.metrics;
create policy "staff manage metrics" on public.metrics for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "public read published highlights" on public.service_highlights;
create policy "public read published highlights" on public.service_highlights for select
  using (published = true and deleted_at is null);
drop policy if exists "staff manage highlights" on public.service_highlights;
create policy "staff manage highlights" on public.service_highlights for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists "public read published updates" on public.update_items;
create policy "public read published updates" on public.update_items for select
  using (published = true and deleted_at is null);
drop policy if exists "staff manage updates" on public.update_items;
create policy "staff manage updates" on public.update_items for all
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Starter content, so the site has something real the moment this runs
-- (matches the sample data in app/page.tsx; safe to edit from the admin
-- area afterwards, these inserts only run once).
-- ---------------------------------------------------------------------------
insert into public.site_sections (slug, type, position, body)
values
  ('hero', 'hero', 0, '{
    "eyebrow": "Ghana → Togo → Benin → Nigeria",
    "heading": "Safe & Reliable Road Trips, Border to Border",
    "text": "Comfortable mini-bus travel between Accra and Lagos, with trips running both ways every day of the week.",
    "cta_label": "Book a seat", "cta_href": "/#contact",
    "secondary_label": "Our route", "secondary_href": "/#route"
  }'::jsonb),
  ('impact', 'impact', 1, '{"eyebrow": "At a glance"}'::jsonb),
  ('why-us', 'why_us', 2, '{
    "eyebrow": "Why choose us", "heading": "Why Travel With Kelex",
    "text": "Six reasons our passengers keep coming back to us for their trips between Ghana and Nigeria."
  }'::jsonb),
  ('about', 'about', 3, '{
    "eyebrow": "Who we are", "heading": "Kelex Transport Ltd",
    "text": "We run the full ECOWAS corridor both ways, in comfortable mini-buses, with experienced drivers and smooth border processing on every trip.",
    "roadmap": ["Accra", "Lomé", "Cotonou", "Lagos"],
    "also_serving": ["Onitsha", "Owerri", "Aba", "Umuahia"],
    "offices": [
      {"name": "Accra Office (Ghana)", "address": "Akasanoma Road, beside Necessaries by Nacia, Accra", "phones": ["0246 907 866", "0500 288 938"], "whatsapp": "233246907866"},
      {"name": "Lagos Office (Nigeria)", "address": "No. 60/61, Lagos–Badagry Expressway, Maza-Maza, by Moshalashi Bus Stop", "phones": ["0805 890 0683", "0814 831 3437"], "whatsapp": "2348058900683"},
      {"name": "Umuahia Office (Nigeria)", "address": "Umuahia, Abia State", "phones": ["0704 051 6948", "0707 207 0470"], "whatsapp": "2347040516948"}
    ]
  }'::jsonb),
  ('gallery', 'gallery', 4, '{"eyebrow": "Gallery", "heading": "See Us on the Ground", "text": "Our offices, our buses and our passengers along the route."}'::jsonb),
  ('updates', 'updates', 5, '{"eyebrow": "Latest", "heading": "Latest Updates"}'::jsonb),
  ('contact', 'get_involved', 6, '{
    "eyebrow": "Ready when you are", "heading": "Ready to Travel With Kelex?",
    "text": "Call or visit one of our offices to book your seat, or ask us anything about the trip.",
    "items": [
      {"label": "Call the Accra office", "href": "tel:+233246907866"},
      {"label": "Call the Lagos office", "href": "tel:+2348058900683"},
      {"label": "Email us", "href": "mailto:kelextransport@gmail.com"}
    ]
  }'::jsonb)
on conflict (slug) do nothing;

insert into public.metrics (label, value, period, position)
values
  ('Countries', 4, 'on the ECOWAS corridor', 0),
  ('Cities served', 6, 'Ghana and Nigeria', 1),
  ('Offices', 3, 'ready to help you', 2),
  ('Border crossings', 2, 'handled for you', 3)
on conflict do nothing;

insert into public.service_highlights (slug, name, summary, accent, icon, position)
values
  ('comfortable-mini-buses', 'Comfortable Mini-Buses', 'Clean, well maintained buses built for a long road trip.', 'gold', 'bus', 0),
  ('affordable-prices', 'Affordable Prices', 'Fair fares for the distance, with no hidden charges.', 'green', 'price', 1),
  ('experienced-drivers', 'Experienced Drivers', 'Drivers who know the route, the roads and the borders well.', 'blue', 'driver', 2),
  ('smooth-border-processing', 'Smooth Border Processing', 'We help you through each border crossing without the usual stress.', 'red', 'border', 3),
  ('daily-weekly-trips', 'Daily & Weekly Trips', 'Regular trips you can plan around, not a one-off schedule.', 'navy', 'calendar', 4),
  ('morning-evening-departures', 'Morning & Evening Departures', 'Choose a morning or evening departure, whichever suits your trip.', 'teal', 'clock', 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Site-wide appearance
-- ---------------------------------------------------------------------------
-- A single row (id always 1) holding the colour scheme currently in use.
-- Public visitors need to read it (to render the right theme); only staff
-- can change it, from /admin/appearance.
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  theme text not null default 'navy' check (theme in ('navy', 'forest', 'charcoal', 'bright', 'custom')),
  -- Only used when theme = 'custom'. The admin's two colour picks; every
  -- other token (card, borders, muted text, legible accent shade, etc.) is
  -- derived from these at request time in lib/color.ts, not stored here.
  custom_background text,
  custom_accent text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, theme) values (1, 'navy') on conflict (id) do nothing;

alter table public.site_settings enable row level security;
drop policy if exists "public read site settings" on public.site_settings;
create policy "public read site settings" on public.site_settings for select
  using (true);
drop policy if exists "staff manage site settings" on public.site_settings;
create policy "staff manage site settings" on public.site_settings for all
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Photo storage bucket
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public read media bucket" on storage.objects;
create policy "public read media bucket" on storage.objects for select
  using (bucket_id = 'media');
drop policy if exists "staff upload media bucket" on storage.objects;
create policy "staff upload media bucket" on storage.objects for insert
  with check (bucket_id = 'media' and public.is_staff());
drop policy if exists "staff update media bucket" on storage.objects;
create policy "staff update media bucket" on storage.objects for update
  using (bucket_id = 'media' and public.is_staff());
drop policy if exists "staff delete media bucket" on storage.objects;
create policy "staff delete media bucket" on storage.objects for delete
  using (bucket_id = 'media' and public.is_staff());

-- ---------------------------------------------------------------------------
-- Gallery photos carried over from the old site. The image files ship with
-- the site in /public/gallery; a storage_path starting with "static:" points
-- at one of those instead of the Storage bucket. Safe to re-run.
-- ---------------------------------------------------------------------------
with old_site(file, alt, caption, n) as (values
  ('gallery-ghana-office.jpg', 'Kelex Transport Ltd ticketing office in Accra, Ghana', 'Ghana Office, Accra', 0),
  ('gallery-nigeria-1.jpg', 'Kelex Transport Ltd ticketing office in Lagos, Nigeria', 'Nigeria Office, Lagos', 1),
  ('gallery-nigeria-2.jpg', 'Kelex Transport Ltd ticketing office, Lagos, Nigeria', 'Nigeria Office, Lagos, Ticketing', 2),
  ('gallery-route-map.jpg', 'Kelex Transport Ltd ECOWAS route map for Ghana, Togo, Benin, Nigeria', 'Our Route: Ghana · Togo · Benin · Nigeria', 3),
  ('gallery-van-interior.jpg', 'Interior of a Kelex Transport Ltd mini-bus', 'Our Fleet: Comfortable Seating', 4),
  ('gallery-passengers.jpg', 'Passengers with luggage ready for a Kelex Transport Ltd trip', 'On The Road: Ready For Departure', 5),
  ('together-we-travel.jpg', 'Travelers walking together with luggage', 'Together We Travel', 6),
  ('getting-ready.jpg', 'Loading luggage into a car trunk', 'Getting Ready', 7),
  ('packed-and-ready.jpg', 'Packing a suitcase into a car trunk', 'Packed & Ready', 8),
  ('on-the-highway.jpg', 'Mini-bus driving on the highway', 'On The Highway', 9),
  ('happy-travelers.jpg', 'Children waving from a car window', 'Happy Travelers', 10),
  ('before-departure.jpg', 'Travelers talking beside a car trunk', 'Before Departure', 11),
  ('golden-hour.jpg', 'Inside a bus at sunset', 'Golden Hour', 12),
  ('heading-home.jpg', 'Passengers riding a bus at sunset', 'Heading Home', 13),
  ('terminal-day.jpg', 'Crowd with luggage at a bus terminal', 'Terminal Day', 14),
  ('easy-rides.jpg', 'Passenger riding a bus with a phone', 'Easy Rides', 15),
  ('boarding-time.jpg', 'Passengers boarding buses', 'Boarding Time', 16),
  ('ready-to-board.jpg', 'Crowd boarding buses at a terminal', 'Ready To Board', 17),
  ('onboard.jpg', 'Inside a bus with rows of seats', 'Onboard', 18),
  ('next-stop.jpg', 'Passengers queueing to board a bus', 'Next Stop', 19),
  ('open-road.jpg', 'Passengers riding with a view of the road', 'The Open Road', 20),
  ('coach-interior.jpg', 'Inside a coach bus with patterned seats', 'On Tour', 21),
  ('colorful-journey.jpg', 'Passengers riding a bus together', 'Together On The Road', 22),
  ('community-ride.jpg', 'Group of passengers riding a bus', 'Group Travel', 23),
  ('standing-room.jpg', 'Passengers riding a bus past palm trees', 'Full House', 24),
  ('express-terminal.jpg', 'Passengers at a bus terminal beside a coach', 'Express Service', 25),
  ('window-seat.jpg', 'Passengers seated on a coach bus', 'Window Seat', 26),
  ('boarding-family.jpg', 'Family boarding a bus with luggage', 'Boarding Together', 27)
)
insert into public.media_assets (storage_path, alt_text, caption, rights_confirmed, created_at)
select 'static:/gallery/' || file, alt, caption, true, timestamptz '2026-01-01 00:00:00+00' + make_interval(mins => n)
from old_site o
where not exists (
  select 1 from public.media_assets m
  where m.storage_path in ('static:/gallery/' || o.file, 'gallery/' || o.file)
);

-- ---------------------------------------------------------------------------
-- Photo order and automatic clean-up of removed photos. Safe to re-run.
-- ---------------------------------------------------------------------------

-- 1. Each photo's place in the gallery (1 = first).
alter table public.media_assets add column if not exists position integer;

-- Number any photo that has no place yet, after the ones that do, oldest first.
with numbered as (
  select id,
         coalesce((select max(position) from public.media_assets), 0)
           + row_number() over (order by created_at, id) as n
  from public.media_assets
  where position is null
)
update public.media_assets m set position = numbered.n
from numbered where m.id = numbered.id;

-- 2. Save a new order in one step. Only staff may call it.
create or replace function public.set_media_order(ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'not allowed';
  end if;
  update public.media_assets m
  set position = o.n
  from unnest(ids) with ordinality as o(id, n)
  where m.id = o.id;
end;
$$;
revoke all on function public.set_media_order(uuid[]) from public, anon;
grant execute on function public.set_media_order(uuid[]) to authenticated;

-- 3. Removed photos are deleted for good after 5 days.
--    The daily keep-alive job (app/api/keep-alive) runs this clean-up, so it
--    may only touch photos that were removed more than 5 days ago.
create or replace function public.is_expired_removed_media(path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.media_assets
    where storage_path = path
      and deleted_at is not null
      and deleted_at < now() - interval '5 days'
  );
$$;

-- Storage paths of photos due for deletion (uploaded files only; photos bundled
-- with the site have no file in Storage).
create or replace function public.expired_removed_media_paths()
returns setof text
language sql
stable
security definer
set search_path = public
as $$
  select storage_path from public.media_assets
  where deleted_at is not null
    and deleted_at < now() - interval '5 days'
    and storage_path not like 'static:%';
$$;

-- Deletes the database records of photos due for deletion.
create or replace function public.purge_expired_removed_media()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  gone integer;
begin
  delete from public.media_assets
  where deleted_at is not null
    and deleted_at < now() - interval '5 days';
  get diagnostics gone = row_count;
  return gone;
end;
$$;

grant execute on function public.expired_removed_media_paths() to anon, authenticated;
grant execute on function public.purge_expired_removed_media() to anon, authenticated;
grant execute on function public.is_expired_removed_media(text) to anon, authenticated;

-- Lets the clean-up job delete a Storage file, but only one whose photo was
-- removed more than 5 days ago. Nothing else in Storage can be deleted this way.
drop policy if exists "clean up expired removed media" on storage.objects;
create policy "clean up expired removed media" on storage.objects for delete
  using (bucket_id = 'media' and public.is_expired_removed_media(name));
-- ---------------------------------------------------------------------------
-- Departure board: up to 3 buses a day in each direction
-- (Nigeria to Ghana, and Ghana to Nigeria), edited on the admin Departures page.
--
-- A bus only shows on the website for 24 hours after it was last saved.
-- After that it disappears from the homepage by itself until the admin
-- saves it again. Safe to run more than once.
-- ---------------------------------------------------------------------------

create table if not exists public.bus_departures (
  id uuid primary key default gen_random_uuid(),
  -- 'ng_gh' = Nigeria to Ghana, 'gh_ng' = Ghana to Nigeria
  direction text not null check (direction in ('ng_gh', 'gh_ng')),
  -- Bus 1, 2 or 3 for that direction
  slot smallint not null check (slot between 1 and 3),
  bus_name text not null default '',
  bus_colour text not null default '',
  plate_number text not null default '',
  boarding_point text not null default '',
  -- When passengers should be at the boarding point
  report_at timestamptz not null,
  -- When the bus leaves
  depart_at timestamptz not null,
  updated_at timestamptz not null default now(),
  unique (direction, slot),
  check (depart_at >= report_at)
);

alter table public.bus_departures enable row level security;

-- Visitors only ever see buses saved in the last 24 hours.
drop policy if exists "public read fresh departures" on public.bus_departures;
create policy "public read fresh departures" on public.bus_departures for select
  using (updated_at > now() - interval '24 hours');

drop policy if exists "staff manage departures" on public.bus_departures;
create policy "staff manage departures" on public.bus_departures for all
  using (public.is_staff()) with check (public.is_staff());

-- Allow the new homepage section type.
alter table public.site_sections drop constraint if exists site_sections_type_check;
alter table public.site_sections add constraint site_sections_type_check
  check (type in ('hero', 'impact', 'why_us', 'about', 'gallery', 'updates', 'get_involved', 'text', 'departures'));

-- Add the "Departures" section straight after the big header (before "At a glance"),
-- only if it is not there yet.
do $$
declare
  hero_pos int;
begin
  if not exists (select 1 from public.site_sections where slug = 'departures') then
    select coalesce(min(position), 0) into hero_pos from public.site_sections where type = 'hero';
    update public.site_sections set position = position + 1 where position > hero_pos;
    insert into public.site_sections (slug, type, position, body)
    values (
      'departures',
      'departures',
      hero_pos + 1,
      jsonb_build_object(
        'eyebrow', 'Departure board',
        'heading', 'Today''s Departures',
        'text', 'Reporting and departure times for each Kelex bus. Please arrive at the boarding point by the reporting time.'
      )
    );
  end if;
end $$;
