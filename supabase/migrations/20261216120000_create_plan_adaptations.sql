-- Weekly plan adaptation (Phase 8). The adapt-plans cron moves each active plan one week forward
-- when its week is over: it progresses or eases each main item from the week's logs (weeks 2–3),
-- deloads week 4, and after week 4 replaces the plan with a fresh block. The arithmetic lives in
-- packages/domain/src/progression; these functions only read due plans and write the result.
-- Every function here is for the service role only.

alter table public.plans
  add column adapt_failures smallint not null default 0 check (adapt_failures >= 0),
  add column adapt_retry_at timestamptz;

-- What the latest weekly adaptation did to an item; null means it was left as it was.
alter table public.plan_items
  add column change text check (change in ('progressed', 'added_load', 'eased', 'deload'));

-- One row per adapted week, so the plan screen can say what changed and why.
create table public.plan_adaptations (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null,
  user_id uuid not null,
  week_index smallint not null check (week_index between 2 and 4),
  kind text not null check (kind in ('progress', 'deload')),
  progressed smallint not null default 0 check (progressed >= 0),
  held smallint not null default 0 check (held >= 0),
  eased smallint not null default 0 check (eased >= 0),
  deloaded smallint not null default 0 check (deloaded >= 0),
  created_at timestamptz not null default now(),
  unique (plan_id, week_index),
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

create index plan_adaptations_user_id_idx on public.plan_adaptations (user_id);

alter table public.plan_adaptations enable row level security;

revoke all on public.plan_adaptations from anon, authenticated;
grant select on public.plan_adaptations to authenticated;

create policy "plan_adaptations: owner can read"
  on public.plan_adaptations for select to authenticated
  using ((select auth.uid()) = user_id);

-- The cron reads timezones through the private helper.
grant usage on schema private to service_role;
grant execute on function private.user_timezone(uuid) to service_role;

-- Active plans whose current week has ended in the user's timezone, oldest first, with the
-- bounds of that week for reading its logs. Plans that keep failing back off and then stop.
create or replace function public.due_plan_adaptations(p_limit integer default 50)
returns table (
  plan_id uuid,
  user_id uuid,
  week_index smallint,
  is_conservative boolean,
  block_start date,
  adapt_failures smallint,
  week_from timestamptz,
  week_to timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    p.id,
    p.user_id,
    p.week_index,
    p.is_conservative,
    p.block_start,
    p.adapt_failures,
    (p.block_start + 7 * (p.week_index - 1))::timestamp at time zone tz.name,
    (p.block_start + 7 * p.week_index)::timestamp at time zone tz.name
  from public.plans p
  cross join lateral (select private.user_timezone(p.user_id) as name) tz
  where p.status = 'active'
    and p.adapt_failures < 3
    and (p.adapt_retry_at is null or p.adapt_retry_at <= now())
    and (now() at time zone tz.name)::date >= p.block_start + 7 * p.week_index
  order by p.block_start + 7 * p.week_index, p.id
  limit least(greatest(p_limit, 1), 200);
$$;

-- Moves a plan from p_from_week to the next week and writes the new prescriptions. The week check
-- makes it idempotent: a repeated or concurrent call changes nothing and returns false. Only the
-- prescription columns change, so the plan keeps the exercises the safety engine approved.
create or replace function public.apply_plan_week(
  p_plan uuid,
  p_from_week smallint,
  p_kind text,
  p_items jsonb,
  p_summary jsonb
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 200 then
    raise exception 'p_items must be an array of at most 200 items' using errcode = '22023';
  end if;

  update public.plans
  set week_index = p_from_week + 1, adapt_failures = 0, adapt_retry_at = null
  where id = p_plan and status = 'active' and week_index = p_from_week
  returning user_id into v_user;
  if v_user is null then
    return false;
  end if;

  update public.plan_items i
  set
    sets = x.sets,
    reps = x.reps,
    duration_seconds = x.duration_seconds,
    distance_m = x.distance_m,
    rpe_target = x.rpe_target,
    change = x.change
  from
    jsonb_to_recordset(p_items) as x (
      id uuid,
      sets smallint,
      reps smallint,
      duration_seconds integer,
      distance_m integer,
      rpe_target smallint,
      change text
    ),
    public.plan_sessions s
  where i.id = x.id and s.id = i.session_id and s.plan_id = p_plan;

  insert into public.plan_adaptations (
    plan_id, user_id, week_index, kind, progressed, held, eased, deloaded
  )
  values (
    p_plan,
    v_user,
    p_from_week + 1,
    p_kind,
    coalesce((p_summary ->> 'progressed')::smallint, 0),
    coalesce((p_summary ->> 'held')::smallint, 0),
    coalesce((p_summary ->> 'eased')::smallint, 0),
    coalesce((p_summary ->> 'deload')::smallint, 0)
  )
  on conflict (plan_id, week_index) do nothing;

  return true;
end;
$$;

-- A failed adaptation retries after 6, 12 and 24 hours, then waits for the user to rebuild.
create or replace function public.record_plan_adapt_failure(p_plan uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.plans
  set
    adapt_failures = adapt_failures + 1,
    adapt_retry_at = now() + make_interval(hours => 6 * (2 ^ adapt_failures)::integer)
  where id = p_plan;
$$;

revoke all on function public.due_plan_adaptations(integer) from public, anon, authenticated;
revoke all on function public.apply_plan_week(uuid, smallint, text, jsonb, jsonb)
  from public, anon, authenticated;
revoke all on function public.record_plan_adapt_failure(uuid) from public, anon, authenticated;
grant execute on function public.due_plan_adaptations(integer) to service_role;
grant execute on function public.apply_plan_week(uuid, smallint, text, jsonb, jsonb) to service_role;
grant execute on function public.record_plan_adapt_failure(uuid) to service_role;
