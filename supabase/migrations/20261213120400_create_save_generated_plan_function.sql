-- Saves a validated plan in one transaction: archives the active plan, inserts the new version with
-- its sessions and items, and marks the job done. Called by the generate-plan Edge Function with
-- the user's own JWT; SECURITY INVOKER, so RLS and every table constraint still apply.
create or replace function public.save_generated_plan(job_id uuid, plan jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_plan_id uuid;
  v_session_id uuid;
  v_session jsonb;
  v_version integer;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if jsonb_typeof(plan) is distinct from 'object'
    or jsonb_typeof(plan -> 'sessions') is distinct from 'array' then
    raise exception 'plan must be an object with a sessions array' using errcode = '22023';
  end if;
  perform 1 from public.plan_jobs j where j.id = job_id and j.user_id = v_user for update;
  if not found then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  update public.plans set status = 'archived' where user_id = v_user and status = 'active';

  select coalesce(max(p.version), 0) + 1 into v_version from public.plans p where p.user_id = v_user;

  insert into public.plans (
    user_id, goal_id, version, status, source, rationale, is_conservative, block_start, block_end
  )
  values (
    v_user,
    (select g.id from public.goals g where g.user_id = v_user and g.is_active
      order by g.created_at desc limit 1),
    v_version,
    'active',
    plan ->> 'source',
    plan ->> 'rationale',
    coalesce((plan ->> 'is_conservative')::boolean, false),
    current_date,
    current_date + 28
  )
  returning id into v_plan_id;

  for v_session in select value from jsonb_array_elements(plan -> 'sessions') loop
    insert into public.plan_sessions (plan_id, user_id, day_of_week, title, focus, estimated_minutes)
    values (
      v_plan_id,
      v_user,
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
      v_session_id, v_user, (item.ordinality - 1)::smallint, i.section, i.exercise_id, i.sets,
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
  set status = 'done', stage = 'done', plan_id = v_plan_id, source = plan ->> 'source', error = null
  where id = job_id;

  return v_plan_id;
end;
$$;

revoke all on function public.save_generated_plan(uuid, jsonb) from public, anon;
grant execute on function public.save_generated_plan(uuid, jsonb) to authenticated;
