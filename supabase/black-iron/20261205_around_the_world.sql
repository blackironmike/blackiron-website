-- Black Iron Athletics: Around the World challenge.
-- Lives in the `black-iron` Supabase project, next to Rally Point.
--
-- The whole gym travels one lap west along latitude 33.1507 N from Frisco.
-- On land, run, bike and walk meters count. On water, only rowing counts.
--
-- Same shape as the Rally Point schema: tables in `public` with RLS on,
-- read only for signed-in users. Every write goes through a SECURITY DEFINER
-- function in `app` that checks auth.uid() itself. `public` holds thin
-- SECURITY INVOKER wrappers so the Data API can reach them.
--
-- Nothing here changes an existing table, function, policy or grant.

-- ------------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------------

-- One row. Also the lock every write takes, so two entries can never be
-- checked against the same position.
create table public.atw_config (
  id boolean primary key default true check (id),
  bike_multiplier numeric(3,2) not null default 1.00 check (bike_multiplier > 0 and bike_multiplier <= 1),
  -- Kickoff. Nothing can be logged before this day, and work done before it does not count.
  starts_on date not null default date '2027-01-01',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.atw_config (id) values (true);

-- The 13 legs of one lap, in travel order. Meters from the gym, heading west.
create table public.atw_legs (
  leg_no smallint primary key,
  is_land boolean not null,
  start_m bigint not null,
  end_m bigint not null,
  name text not null,
  from_place text not null,
  to_place text not null,
  check (end_m > start_m)
);
insert into public.atw_legs (leg_no, is_land, start_m, end_m, name, from_place, to_place) values
  ( 1, true,         0,  1916259, 'Texas to the Pacific', 'Frisco, TX',             'Carlsbad, California'),
  ( 2, false,  1916259, 12128222, 'The Pacific',          'Carlsbad, California',   'Shikoku, Japan'),
  ( 3, true,  12128222, 12194461, 'Shikoku',              'Kochi coast',            'Ehime coast'),
  ( 4, false, 12194461, 12252304, 'Bungo Channel',        'Shikoku',                'Kyushu'),
  ( 5, true,  12252304, 12397842, 'Kyushu',               'Usuki',                  'Ariake coast'),
  ( 6, false, 12397842, 12407172, 'Ariake Sea',           'Fukuoka side',           'Saga side'),
  ( 7, true,  12407172, 12451953, 'Saga to Sasebo',       'Saga',                   'Sasebo'),
  ( 8, false, 12451953, 13284135, 'East China Sea',       'Sasebo, Japan',          'Jiangsu coast, China'),
  ( 9, true,  13284135, 21273835, 'Across Asia',          'Jiangsu coast, China',   'Mediterranean coast'),
  (10, false, 21273835, 23472775, 'The Mediterranean',    'Levant coast',           'Ras Ajdir, Tunisia'),
  (11, true,  23472775, 25358247, 'North Africa',         'Ras Ajdir, Tunisia',     'El Jadida, Morocco'),
  (12, false, 25358247, 31947604, 'The Atlantic',         'El Jadida, Morocco',     'South Carolina coast'),
  (13, true,  31947604, 33585847, 'The home stretch',     'South Carolina coast',   'Frisco, TX');

-- The migration stops here if the seed is wrong.
do $$
declare v_total bigint; v_land bigint; v_water bigint; v_gaps int;
begin
  select max(end_m), sum(end_m - start_m) filter (where is_land), sum(end_m - start_m) filter (where not is_land)
    into v_total, v_land, v_water from public.atw_legs;
  select count(*) into v_gaps from (
    select start_m, coalesce(lag(end_m) over (order by leg_no), 0) as prev_end from public.atw_legs) g
  where g.start_m <> g.prev_end;
  if v_total <> 33585847 or v_land <> 13686232 or v_water <> 19899615 or v_gaps <> 0 then
    raise exception 'Leg seed is wrong: total %, land %, water %, gaps %', v_total, v_land, v_water, v_gaps;
  end if;
end $$;

-- One row per logged effort.
--   meters     what the member did, whole meters
--   counted_m  what moved the gym (meters x the bike multiplier at the time it was saved)
--   start_m    where the gym was, all laps included, when the entry was saved
--   logged_by  the coach who entered it for the member, null when they logged it themselves
create table public.atw_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('run','bike','walk','row')),
  meters int not null check (meters > 0),
  counted_m int not null check (counted_m > 0),
  source text not null check (source in ('class','own')),
  work_date date not null,
  start_m bigint not null check (start_m >= 0),
  logged_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index atw_entries_user on public.atw_entries (user_id);
create index atw_entries_recent on public.atw_entries (created_at desc);
create index atw_entries_logged_by on public.atw_entries (logged_by) where logged_by is not null;

-- ------------------------------------------------------------------
-- Read helpers (not callable from the API)
-- ------------------------------------------------------------------

-- Where the gym is right now. Totals come from here, never from rows sent to the browser.
create function app.atw_state() returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (
    select coalesce(sum(e.counted_m), 0)::bigint as total_m,
           count(distinct e.user_id) as athletes,
           min((e.created_at at time zone 'America/Chicago')::date) as started_on
    from public.atw_entries e
  ), l as (select max(end_m) as lap_total from public.atw_legs)
  select jsonb_build_object(
    'total_m', t.total_m,
    'lap_total', l.lap_total,
    'laps', t.total_m / l.lap_total,
    'lap_m', t.total_m % l.lap_total,
    'leg_no', g.leg_no,
    'is_land', g.is_land,
    'athletes', t.athletes,
    'started_on', t.started_on,
    'today', app.today(),
    'bike_multiplier', (select c.bike_multiplier from public.atw_config c),
    'starts_on', (select c.starts_on from public.atw_config c))
  from t cross join l
  join public.atw_legs g on t.total_m % l.lap_total >= g.start_m and t.total_m % l.lap_total < g.end_m
$$;

create function app.atw_legs_json() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_agg(jsonb_build_object('no', g.leg_no, 'land', g.is_land, 's', g.start_m, 'e', g.end_m,
           'name', g.name, 'from', g.from_place, 'to', g.to_place) order by g.leg_no)
  from public.atw_legs g
$$;

-- ------------------------------------------------------------------
-- Member functions
-- ------------------------------------------------------------------

-- Everything the challenge page shows, in one call.
create function app.atw_home() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_coach boolean := app.is_coach();
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  if not app.is_verified() then raise exception 'Members only.'; end if;
  return jsonb_build_object(
    'me', jsonb_build_object('id', v_uid, 'coach', v_coach),
    'state', app.atw_state(),
    'legs', app.atw_legs_json(),
    -- One row per athlete. The browser filters by mode, it never adds up entries.
    'board', (select coalesce(jsonb_agg(jsonb_build_object(
          'id', b.user_id, 'name', p.display_name, 'photo', p.photo_path,
          'total', b.total, 'run', b.run, 'bike', b.bike, 'walk', b.walk, 'row', b.row_m)
          order by b.total desc, p.display_name), '[]'::jsonb)
      from (select e.user_id, sum(e.counted_m) as total,
                   coalesce(sum(e.counted_m) filter (where e.mode = 'run'), 0) as run,
                   coalesce(sum(e.counted_m) filter (where e.mode = 'bike'), 0) as bike,
                   coalesce(sum(e.counted_m) filter (where e.mode = 'walk'), 0) as walk,
                   coalesce(sum(e.counted_m) filter (where e.mode = 'row'), 0) as row_m
            from public.atw_entries e group by e.user_id) b
      join public.profiles p on p.id = b.user_id),
    'feed', (select coalesce(jsonb_agg(f.x order by f.created_at desc), '[]'::jsonb) from (
        select e.created_at, jsonb_build_object(
          'id', e.id, 'user_id', e.user_id, 'name', p.display_name, 'mode', e.mode, 'meters', e.meters,
          'counted', e.counted_m, 'source', e.source, 'date', e.work_date,
          'by_coach', e.logged_by is not null, 'can_remove', v_coach or e.user_id = v_uid) as x
        from public.atw_entries e join public.profiles p on p.id = e.user_id
        order by e.created_at desc limit 40) f));
end $$;

-- Log meters. A member logs for themselves. A coach or admin can pass p_user to log for anyone.
-- The position check and the insert happen under one lock, so the gym's position
-- cannot move between the two.
create function app.atw_log(p_mode text, p_meters int, p_source text, p_date date, p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_user uuid; v_today date := app.today();
  v_cap int; v_mult numeric; v_start date; v_total bigint; v_lap bigint; v_pos bigint;
  leg public.atw_legs%rowtype; v_counted int; v_id bigint;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  if not app.is_verified() then raise exception 'Members only.'; end if;
  v_user := coalesce(p_user, v_uid);
  if v_user <> v_uid then
    if not app.is_coach() then raise exception 'Only a coach can log for someone else.'; end if;
    if not exists (select 1 from public.profile_private where id = v_user and verified) then
      raise exception 'That member was not found.';
    end if;
  end if;

  v_cap := case p_mode when 'run' then 120000 when 'bike' then 400000 when 'walk' then 80000 when 'row' then 150000 end;
  if v_cap is null then raise exception 'Pick run, bike, walk or row.'; end if;
  if p_source is null or p_source not in ('class', 'own') then raise exception 'Pick class or on your own.'; end if;
  if p_meters is null or p_meters < 1 then raise exception 'Enter a distance above zero.'; end if;
  if p_meters > v_cap then
    raise exception 'That is more than % km in one % entry. Check the unit, or split it into separate entries.', v_cap / 1000, p_mode;
  end if;
  if p_date is null then p_date := v_today; end if;
  if p_date > v_today then raise exception 'That date is in the future.'; end if;

  -- Everyone who logs or removes waits here in turn.
  select c.bike_multiplier, c.starts_on into strict v_mult, v_start from public.atw_config c where c.id for update;
  if v_today < v_start then raise exception 'The trip starts on %.', to_char(v_start, 'FMMonth FMDD'); end if;
  if p_date < v_start then raise exception 'Only work from % on counts.', to_char(v_start, 'FMMonth FMDD'); end if;

  select coalesce(sum(e.counted_m), 0) into v_total from public.atw_entries e;
  select max(g.end_m) into v_lap from public.atw_legs g;
  v_pos := v_total % v_lap;
  select * into strict leg from public.atw_legs g where v_pos >= g.start_m and v_pos < g.end_m;

  if leg.is_land and p_mode = 'row' then
    raise exception 'We are on land right now. Run, bike or walk meters count until we reach %.', leg.to_place;
  end if;
  if not leg.is_land and p_mode <> 'row' then
    raise exception 'We are on water right now. Only rowing counts until we reach %.', leg.to_place;
  end if;

  -- An entry that carries across a coast counts in full.
  v_counted := greatest(1, round(p_meters * case when p_mode = 'bike' then v_mult else 1 end)::int);
  insert into public.atw_entries (user_id, mode, meters, counted_m, source, work_date, start_m, logged_by)
  values (v_user, p_mode, p_meters, v_counted, p_source, p_date, v_total, case when v_user <> v_uid then v_uid end)
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'counted', v_counted, 'from_leg', leg.leg_no, 'state', app.atw_state());
end $$;

-- Remove an entry. Members remove their own. Coaches and admins remove any.
create function app.atw_remove(p_id bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_owner uuid;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  perform 1 from public.atw_config c where c.id for update;
  select e.user_id into v_owner from public.atw_entries e where e.id = p_id;
  if not found then raise exception 'That entry is already gone.'; end if;
  if v_owner <> v_uid and not app.is_coach() then raise exception 'You can only remove your own entries.'; end if;
  delete from public.atw_entries where id = p_id;
  return app.atw_state();
end $$;

-- ------------------------------------------------------------------
-- Coach functions
-- ------------------------------------------------------------------

-- Bike meters count at this rate from now on. Entries already saved keep the rate they were saved at,
-- so the gym's position never jumps when the rate changes.
create function app.atw_set_bike_multiplier(p_value numeric) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_coach() then raise exception 'Coaches only.'; end if;
  if p_value is null or p_value <= 0 or p_value > 1 then raise exception 'Enter a rate above 0 and up to 1.'; end if;
  update public.atw_config set bike_multiplier = round(p_value, 2), updated_by = auth.uid(), updated_at = now() where id;
  return app.atw_state();
end $$;

-- ------------------------------------------------------------------
-- Gym TV: no sign-in. Names and photos only for members who said yes to the screen.
-- ------------------------------------------------------------------
create function app.atw_tv() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'state', app.atw_state(),
    'legs', app.atw_legs_json(),
    'top', (select coalesce(jsonb_agg(q.x order by q.total desc, q.nm), '[]'::jsonb) from (
        select b.total, p.display_name as nm,
               jsonb_build_object('name', p.display_name, 'photo', p.photo_path, 'total', b.total) as x
        from (select e.user_id, sum(e.counted_m) as total from public.atw_entries e group by e.user_id) b
        join public.profiles p on p.id = b.user_id and p.show_on_tv
        order by b.total desc, p.display_name limit 10) q))
$$;

-- ------------------------------------------------------------------
-- API wrappers
-- ------------------------------------------------------------------
create function public.atw_home() returns jsonb language sql stable security invoker set search_path = '' as $$ select app.atw_home() $$;
create function public.atw_log(p_mode text, p_meters int, p_source text default 'own', p_date date default null, p_user uuid default null)
  returns jsonb language sql security invoker set search_path = '' as $$ select app.atw_log(p_mode, p_meters, p_source, p_date, p_user) $$;
create function public.atw_remove(p_id bigint) returns jsonb language sql security invoker set search_path = '' as $$ select app.atw_remove(p_id) $$;
create function public.atw_set_bike_multiplier(p_value numeric) returns jsonb language sql security invoker set search_path = '' as $$ select app.atw_set_bike_multiplier(p_value) $$;
create function public.atw_tv() returns jsonb language sql stable security invoker set search_path = '' as $$ select app.atw_tv() $$;

-- ------------------------------------------------------------------
-- Privileges: start from nothing, grant what each role needs.
-- ------------------------------------------------------------------
revoke all on public.atw_config, public.atw_legs, public.atw_entries from public, anon, authenticated;
revoke execute on function
  app.atw_state(), app.atw_legs_json(), app.atw_home(), app.atw_log(text, int, text, date, uuid),
  app.atw_remove(bigint), app.atw_set_bike_multiplier(numeric), app.atw_tv(),
  public.atw_home(), public.atw_log(text, int, text, date, uuid), public.atw_remove(bigint),
  public.atw_set_bike_multiplier(numeric), public.atw_tv()
from public, anon, authenticated;

grant select on public.atw_config, public.atw_legs, public.atw_entries to authenticated;

grant execute on function
  app.atw_home(), app.atw_log(text, int, text, date, uuid), app.atw_remove(bigint),
  app.atw_set_bike_multiplier(numeric), app.atw_tv(),
  public.atw_home(), public.atw_log(text, int, text, date, uuid), public.atw_remove(bigint),
  public.atw_set_bike_multiplier(numeric), public.atw_tv()
to authenticated;
grant execute on function app.atw_tv(), public.atw_tv() to anon;

-- ------------------------------------------------------------------
-- Row level security. Read only. There is no insert, update or delete policy
-- on purpose: a direct insert would skip the land and water check.
-- ------------------------------------------------------------------
alter table public.atw_config enable row level security;
alter table public.atw_legs enable row level security;
alter table public.atw_entries enable row level security;

create policy "read atw config" on public.atw_config for select to authenticated using (true);
create policy "read atw legs" on public.atw_legs for select to authenticated using (true);
create policy "read own atw entries" on public.atw_entries for select to authenticated
  using (user_id = (select auth.uid()) or (select app.is_coach()));
