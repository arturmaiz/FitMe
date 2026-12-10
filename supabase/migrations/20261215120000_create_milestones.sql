-- Milestone badges (Phase 7). The server awards them from workout history, so a badge can never
-- be self-assigned: users may read their rows and mark them seen, nothing else. The thresholds
-- mirror MILESTONE_THRESHOLDS in packages/domain/src/progress/milestones.ts; keep them in sync and
-- never remove or lower one. Weeks run Monday to Sunday in the user's timezone.

-- Internal helpers live in `private`, which the Data API does not expose.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- A profile timezone the database knows, or UTC. A bad stored value must never break a query.
create or replace function private.user_timezone(p_user uuid)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (
      select p.timezone
      from public.profiles p
      where p.id = p_user
        and exists (select 1 from pg_catalog.pg_timezone_names z where z.name = p.timezone)
    ),
    'UTC'
  );
$$;

revoke all on function private.user_timezone(uuid) from public;
grant execute on function private.user_timezone(uuid) to authenticated;

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('sessions', 'minutes', 'streak_weeks')),
  threshold integer not null check (threshold > 0),
  achieved_at timestamptz not null,
  -- Set by the client once the badge reveal has played, so it plays once.
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, threshold)
);

create index milestones_user_id_achieved_at_idx on public.milestones (user_id, achieved_at desc);

create trigger milestones_set_updated_at
  before update on public.milestones
  for each row execute function public.set_updated_at();

alter table public.milestones enable row level security;

revoke all on public.milestones from anon, authenticated;
grant select on public.milestones to authenticated;
grant update (seen_at) on public.milestones to authenticated;

create policy "milestones: owner can read"
  on public.milestones for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "milestones: owner can mark seen"
  on public.milestones for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Awards every badge the user's history has reached, dated by the workout that reached it.
-- Idempotent; deleting a workout later never takes a badge back. Owner-only: reached through the
-- trigger below (and the backfill), never called by a client.
create or replace function private.award_milestones(p_user uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  with logs as (
    select
      w.performed_at,
      row_number() over (order by w.performed_at, w.id) as n,
      sum(coalesce(w.duration_minutes, 0)) over (order by w.performed_at, w.id) as minutes,
      date_trunc('week', w.performed_at at time zone private.user_timezone(p_user))::date as week
    from public.workout_logs w
    where w.user_id = p_user
  ),
  weeks as (
    select week, min(performed_at) as first_at
    from logs
    group by week
  ),
  -- Consecutive weeks share an island: the week minus 7 days per rank stays constant.
  islands as (
    select week, first_at, week - (row_number() over (order by week) * 7)::integer as island
    from weeks
  ),
  runs as (
    select first_at, row_number() over (partition by island order by week) as streak
    from islands
  ),
  earned as (
    select 'sessions' as kind, t.threshold, (
      select l.performed_at from logs l where l.n = t.threshold
    ) as achieved_at
    from unnest(array[1, 10, 25, 50, 100, 250]) as t (threshold)
    union all
    select 'minutes', t.threshold, (
      select min(l.performed_at) from logs l where l.minutes >= t.threshold
    )
    from unnest(array[600, 1500, 3000, 6000]) as t (threshold)
    union all
    select 'streak_weeks', t.threshold, (
      select min(r.first_at) from runs r where r.streak = t.threshold
    )
    from unnest(array[2, 4, 8, 12, 26, 52]) as t (threshold)
  )
  insert into public.milestones (user_id, kind, threshold, achieved_at)
  select p_user, e.kind, e.threshold, e.achieved_at
  from earned e
  where e.achieved_at is not null
  on conflict (user_id, kind, threshold) do nothing;
$$;

revoke all on function private.award_milestones(uuid) from public;

-- Statement-level, so a multi-row write awards once per user. Transition tables allow one event
-- per trigger, hence two triggers sharing the function.
create or replace function private.award_milestones_after_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  for v_user in select distinct r.user_id from new_rows r loop
    perform private.award_milestones(v_user);
  end loop;
  return null;
end;
$$;

revoke all on function private.award_milestones_after_write() from public;

create trigger workout_logs_award_milestones_insert
  after insert on public.workout_logs
  referencing new table as new_rows
  for each statement execute function private.award_milestones_after_write();

create trigger workout_logs_award_milestones_update
  after update on public.workout_logs
  referencing new table as new_rows
  for each statement execute function private.award_milestones_after_write();

-- Backfill everyone who trained before badges existed.
select private.award_milestones(u.user_id)
from (select distinct w.user_id from public.workout_logs w) as u;
