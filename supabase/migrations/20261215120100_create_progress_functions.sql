-- Progress aggregations (Phase 7). The page reads these instead of raw logs, so it stays fast with a
-- long history. All are SECURITY INVOKER and scoped to auth.uid(), so RLS still applies. Days and
-- weeks are in the user's timezone; weeks run Monday to Sunday.
--
-- Basic progress (summary, daily totals) is free. The rest is the `advanced_analytics` feature in
-- packages/domain/src/entitlements/features.ts, enforced here by private.require_premium().
-- Estimated 1RM is Epley, w × (1 + reps / 30), for 1–12 reps: the same as estimateOneRepMax.

create or replace function private.require_premium()
returns void
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if public.current_tier() <> 'premium' then
    raise exception 'Premium feature' using errcode = '42501';
  end if;
end;
$$;

revoke all on function private.require_premium() from public;
grant execute on function private.require_premium() to authenticated;

-- Epley estimate, or null for sets it can't estimate well.
create or replace function private.e1rm(p_weight numeric, p_reps integer)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case
    when p_weight > 0 and p_reps = 1 then p_weight
    when p_weight > 0 and p_reps between 2 and 12 then p_weight * (1 + p_reps / 30.0)
  end;
$$;

revoke all on function private.e1rm(numeric, integer) from public;
grant execute on function private.e1rm(numeric, integer) to authenticated;

-- Headline numbers: streaks, lifetime totals and this calendar month.
create or replace function public.progress_summary()
returns table (
  current_streak_weeks integer,
  best_streak_weeks integer,
  total_sessions integer,
  total_minutes integer,
  sessions_this_month integer,
  minutes_this_month integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  with tz as (
    select private.user_timezone((select auth.uid())) as name
  ),
  logs as (
    select
      (w.performed_at at time zone tz.name)::date as day,
      coalesce(w.duration_minutes, 0) as minutes
    from public.workout_logs w, tz
    where w.user_id = (select auth.uid())
  ),
  today as (
    select (now() at time zone tz.name)::date as day from tz
  ),
  weeks as (
    select distinct date_trunc('week', l.day)::date as week from logs l
  ),
  islands as (
    select week, week - (row_number() over (order by week) * 7)::integer as island from weeks
  ),
  runs as (
    select min(week) as first_week, max(week) as last_week, count(*)::integer as length
    from islands
    group by island
  )
  select
    -- A streak is still alive while this week or last week has a workout.
    coalesce((
      select r.length from runs r, today
      where r.last_week >= date_trunc('week', today.day)::date - 7
    ), 0),
    coalesce((select max(r.length) from runs r), 0),
    (select count(*)::integer from logs),
    (select coalesce(sum(l.minutes), 0)::integer from logs l),
    (
      select count(*)::integer from logs l, today
      where l.day >= date_trunc('month', today.day)::date
    ),
    (
      select coalesce(sum(l.minutes), 0)::integer from logs l, today
      where l.day >= date_trunc('month', today.day)::date
    );
$$;

revoke all on function public.progress_summary() from public, anon;
grant execute on function public.progress_summary() to authenticated;

-- Sessions, minutes and distance per day and activity, for the last `days` days (today included).
-- Drives the consistency calendar and the weekly minutes chart.
create or replace function public.progress_daily(days integer default 84)
returns table (day date, activity text, sessions integer, minutes integer, distance_km numeric)
language sql
stable
security invoker
set search_path = ''
as $$
  with tz as (
    select private.user_timezone((select auth.uid())) as name
  ),
  bounds as (
    select (now() at time zone tz.name)::date - (least(greatest(days, 1), 400) - 1) as first_day
    from tz
  )
  select
    (w.performed_at at time zone tz.name)::date as day,
    w.activity,
    count(*)::integer,
    coalesce(sum(w.duration_minutes), 0)::integer,
    coalesce(sum(w.distance_km), 0)::numeric
  from public.workout_logs w, tz, bounds
  where w.user_id = (select auth.uid())
    -- One spare day on the UTC side keeps the index range; the date filter below is exact.
    and w.performed_at >= bounds.first_day - 1
    and (w.performed_at at time zone tz.name)::date >= bounds.first_day
  group by 1, 2
  order by 1, 2;
$$;

revoke all on function public.progress_daily(integer) from public, anon;
grant execute on function public.progress_daily(integer) to authenticated;

-- Each exercise's best estimated 1RM per day. Sets without a catalog id are grouped by name.
create or replace function public.progress_strength(days integer default 84)
returns table (
  exercise_key text,
  exercise_id text,
  exercise_name text,
  day date,
  e1rm numeric,
  weight_kg numeric,
  reps integer
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz text := private.user_timezone((select auth.uid()));
  v_first date := (now() at time zone v_tz)::date - (least(greatest(days, 1), 400) - 1);
begin
  perform private.require_premium();
  return query
    select distinct on (k.key, k.day)
      k.key, k.exercise_id, k.name, k.day, round(k.e1rm, 1), k.weight_kg, k.reps
    from (
      select
        coalesce(s.exercise_id, 'name:' || lower(s.exercise_name)) as key,
        s.exercise_id,
        coalesce(e.name, s.exercise_name) as name,
        (w.performed_at at time zone v_tz)::date as day,
        private.e1rm(s.weight_kg, s.reps) as e1rm,
        s.weight_kg,
        s.reps::integer as reps
      from public.set_logs s
      join public.workout_logs w on w.id = s.workout_log_id and w.user_id = s.user_id
      left join public.exercises e on e.id = s.exercise_id
      where s.user_id = (select auth.uid())
        and w.performed_at >= v_first - 1
        and (w.performed_at at time zone v_tz)::date >= v_first
        and private.e1rm(s.weight_kg, s.reps) is not null
    ) as k
    order by k.key, k.day, k.e1rm desc, k.weight_kg desc;
end;
$$;

revoke all on function public.progress_strength(integer) from public, anon;
grant execute on function public.progress_strength(integer) to authenticated;

-- Personal records, newest first: days whose best estimated 1RM beat every earlier day of that
-- exercise. An exercise's first day sets the baseline and is not a record.
create or replace function public.progress_prs(max_rows integer default 30)
returns table (
  exercise_key text,
  exercise_id text,
  exercise_name text,
  day date,
  e1rm numeric,
  weight_kg numeric,
  reps integer,
  previous_e1rm numeric
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz text := private.user_timezone((select auth.uid()));
begin
  perform private.require_premium();
  return query
    with sets as (
      select
        coalesce(s.exercise_id, 'name:' || lower(s.exercise_name)) as key,
        s.exercise_id,
        coalesce(e.name, s.exercise_name) as name,
        (w.performed_at at time zone v_tz)::date as day,
        private.e1rm(s.weight_kg, s.reps) as e1rm,
        s.weight_kg,
        s.reps::integer as reps
      from public.set_logs s
      join public.workout_logs w on w.id = s.workout_log_id and w.user_id = s.user_id
      left join public.exercises e on e.id = s.exercise_id
      where s.user_id = (select auth.uid())
        and private.e1rm(s.weight_kg, s.reps) is not null
    ),
    daily as (
      select distinct on (sets.key, sets.day) sets.*
      from sets
      order by sets.key, sets.day, sets.e1rm desc, sets.weight_kg desc
    ),
    ranked as (
      select
        daily.*,
        max(daily.e1rm) over (
          partition by daily.key order by daily.day
          rows between unbounded preceding and 1 preceding
        ) as previous
      from daily
    )
    select r.key, r.exercise_id, r.name, r.day, round(r.e1rm, 1), r.weight_kg, r.reps,
      round(r.previous, 1)
    from ranked r
    where r.previous is not null and r.e1rm > r.previous
    order by r.day desc, r.e1rm desc
    limit least(greatest(max_rows, 1), 100);
end;
$$;

revoke all on function public.progress_prs(integer) from public, anon;
grant execute on function public.progress_prs(integer) to authenticated;

-- Runs with a distance, for the distance and pace trends. Pace is seconds per km when the run
-- has a duration too.
create or replace function public.progress_runs(days integer default 84)
returns table (
  id uuid,
  day date,
  distance_km numeric,
  duration_minutes integer,
  pace_seconds_per_km integer
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz text := private.user_timezone((select auth.uid()));
  v_first date := (now() at time zone v_tz)::date - (least(greatest(days, 1), 400) - 1);
begin
  perform private.require_premium();
  return query
    select
      w.id,
      (w.performed_at at time zone v_tz)::date,
      w.distance_km,
      w.duration_minutes::integer,
      case when w.duration_minutes > 0
        then round(w.duration_minutes * 60 / w.distance_km)::integer
      end
    from public.workout_logs w
    where w.user_id = (select auth.uid())
      and w.activity = 'running'
      and w.distance_km > 0
      and w.performed_at >= v_first - 1
      and (w.performed_at at time zone v_tz)::date >= v_first
    order by w.performed_at;
end;
$$;

revoke all on function public.progress_runs(integer) from public, anon;
grant execute on function public.progress_runs(integer) to authenticated;

-- Sets per muscle over the last `days` days: a full set for each primary muscle, half a set for each
-- secondary one. Only sets linked to the catalog count, since only those have muscles.
create or replace function public.progress_muscles(days integer default 28)
returns table (muscle text, sets numeric)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_tz text := private.user_timezone((select auth.uid()));
  v_first date := (now() at time zone v_tz)::date - (least(greatest(days, 1), 400) - 1);
begin
  perform private.require_premium();
  return query
    select m.muscle, sum(m.weight)::numeric
    from public.set_logs s
    join public.workout_logs w on w.id = s.workout_log_id and w.user_id = s.user_id
    join public.exercises e on e.id = s.exercise_id
    cross join lateral (
      select p.muscle, 1.0 as weight from unnest(e.primary_muscles) as p (muscle)
      union all
      select q.muscle, 0.5 from unnest(e.secondary_muscles) as q (muscle)
    ) as m
    where s.user_id = (select auth.uid())
      and w.performed_at >= v_first - 1
      and (w.performed_at at time zone v_tz)::date >= v_first
    group by m.muscle
    order by 2 desc;
end;
$$;

revoke all on function public.progress_muscles(integer) from public, anon;
grant execute on function public.progress_muscles(integer) to authenticated;
