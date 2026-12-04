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
