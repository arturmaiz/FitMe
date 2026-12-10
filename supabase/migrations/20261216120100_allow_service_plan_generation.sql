-- Lets the adapt-plans cron build a user's next block with the same pipeline as generate-plan.
-- The cron runs as the service role, where auth.uid() is null, so the user is passed explicitly.
-- For signed-in users nothing changes: they can still only act on themselves.

alter table public.plan_jobs drop constraint plan_jobs_reason_check;
alter table public.plan_jobs add constraint plan_jobs_reason_check check (
  reason in ('onboarding', 'manual', 'injury_change', 'goal_change', 'block_renewal')
);

-- A user's tier now. SECURITY INVOKER: under RLS a user only sees their own entitlement, so asking
-- about anyone else simply answers 'free'.
create or replace function public.tier_of(p_user uuid)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (
      select e.tier
      from public.entitlements e
      where e.user_id = p_user
        and e.status in ('active', 'trialing')
        and (e.current_period_end is null or e.current_period_end > now())
    ),
    'free'
  );
$$;

create or replace function public.current_tier()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select public.tier_of((select auth.uid()));
$$;

revoke all on function public.tier_of(uuid) from public, anon;
grant execute on function public.tier_of(uuid) to authenticated, service_role;

-- save_generated_plan() for a given user. A signed-in caller may only save for themselves; only
-- the service role may name another user. SECURITY INVOKER, so RLS and every constraint apply.
create or replace function public.save_plan_for(p_user uuid, p_job uuid, p_plan jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_plan_id uuid;
  v_session_id uuid;
  v_session jsonb;
  v_version integer;
begin
  if p_user is null
    or (p_user is distinct from (select auth.uid()) and current_user <> 'service_role') then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if jsonb_typeof(p_plan) is distinct from 'object'
    or jsonb_typeof(p_plan -> 'sessions') is distinct from 'array' then
    raise exception 'plan must be an object with a sessions array' using errcode = '22023';
  end if;
  perform 1 from public.plan_jobs j where j.id = p_job and j.user_id = p_user for update;
  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  update public.plans set status = 'archived' where user_id = p_user and status = 'active';

  select coalesce(max(p.version), 0) + 1 into v_version from public.plans p where p.user_id = p_user;

  insert into public.plans (
    user_id, goal_id, version, status, source, rationale, is_conservative, block_start, block_end
  )
  values (
    p_user,
    (select g.id from public.goals g where g.user_id = p_user and g.is_active
      order by g.created_at desc limit 1),
    v_version,
    'active',
    p_plan ->> 'source',
    p_plan ->> 'rationale',
    coalesce((p_plan ->> 'is_conservative')::boolean, false),
    current_date,
    current_date + 28
  )
  returning id into v_plan_id;

  for v_session in select value from jsonb_array_elements(p_plan -> 'sessions') loop
    insert into public.plan_sessions (plan_id, user_id, day_of_week, title, focus, estimated_minutes)
    values (
      v_plan_id,
      p_user,
      (v_session ->> 'day_of_week')::smallint,
      v_session ->> 'title',
      v_session ->> 'focus',
      (v_session ->> 'estimated_minutes')::smallint
    )
    returning id into v_session_id;

    insert into public.plan_items (
      session_id, user_id, position, section, exercise_id, sets, reps, duration_seconds,
      distance_m, rpe_target, rest_seconds, notes, swapped_from_id, protects
    )
    select
      v_session_id, p_user, (item.ordinality - 1)::smallint, i.section, i.exercise_id, i.sets,
      i.reps, i.duration_seconds, i.distance_m, i.rpe_target, i.rest_seconds, i.notes,
      i.swapped_from_id, coalesce(i.protects, '{}')
    from jsonb_array_elements(v_session -> 'items') with ordinality as item (value, ordinality)
    cross join lateral jsonb_to_record(item.value) as i (
      section text,
      exercise_id text,
      sets smallint,
      reps smallint,
      duration_seconds integer,
      distance_m integer,
      rpe_target smallint,
      rest_seconds smallint,
      notes text,
      swapped_from_id text,
      protects text[]
    );
  end loop;

  update public.plan_jobs
  set status = 'done', stage = 'done', plan_id = v_plan_id, source = p_plan ->> 'source', error = null
  where id = p_job;

  return v_plan_id;
end;
$$;

revoke all on function public.save_plan_for(uuid, uuid, jsonb) from public, anon;
grant execute on function public.save_plan_for(uuid, uuid, jsonb) to authenticated, service_role;

-- The original entry point keeps working for older function deployments.
create or replace function public.save_generated_plan(job_id uuid, plan jsonb)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select public.save_plan_for((select auth.uid()), job_id, plan);
$$;
