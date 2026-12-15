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
