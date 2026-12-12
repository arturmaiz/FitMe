-- Coach decisions and the coach-checkin cron (Phase 9).

-- Applies an approved proposal. The coach-proposal function has already applied the change to the
-- current plan and re-validated it (safety allowlist, validatePlan, finalizePlan); this writes the
-- result and marks the proposal approved in one transaction. Only prescriptions, exercises and
-- session days change: no rows are added or removed. A proposal whose plan is no longer active,
-- or that is past its expiry, becomes 'expired' instead. Returns the proposal's final status.
--
-- SECURITY DEFINER because users have no update rights on plan rows; every statement is scoped
-- to the caller and the proposal's own plan.
create or replace function public.apply_coach_proposal(
  p_proposal uuid,
  p_items jsonb,
  p_sessions jsonb,
  p_job uuid default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_proposal public.coach_proposals;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 200
    or jsonb_typeof(p_sessions) is distinct from 'array' or jsonb_array_length(p_sessions) > 7 then
    raise exception 'p_items and p_sessions must be small arrays' using errcode = '22023';
  end if;

  select * into v_proposal from public.coach_proposals
  where id = p_proposal and user_id = v_user
  for update;
  if not found then
    raise exception 'Proposal not found' using errcode = 'P0002';
  end if;
  if v_proposal.status <> 'pending' then
    return v_proposal.status;
  end if;
  if v_proposal.expires_at <= now() or not exists (
    select 1 from public.plans p
    where p.id = v_proposal.plan_id and p.user_id = v_user and p.status = 'active'
  ) then
    update public.coach_proposals set status = 'expired', decided_at = now() where id = p_proposal;
    return 'expired';
  end if;
  if p_job is not null and not exists (
    select 1 from public.plan_jobs j where j.id = p_job and j.user_id = v_user
  ) then
    raise exception 'Job not found' using errcode = 'P0002';
  end if;

  update public.plan_sessions s
  set day_of_week = x.day_of_week
  from jsonb_to_recordset(p_sessions) as x (id uuid, day_of_week smallint)
  where s.id = x.id and s.plan_id = v_proposal.plan_id and s.user_id = v_user;

  update public.plan_items i
  set
    exercise_id = x.exercise_id,
    sets = x.sets,
    reps = x.reps,
    duration_seconds = x.duration_seconds,
    distance_m = x.distance_m,
    rpe_target = x.rpe_target,
    swapped_from_id = x.swapped_from_id,
    protects = coalesce(x.protects, '{}')
  from
    jsonb_to_recordset(p_items) as x (
      id uuid,
      exercise_id text,
      sets smallint,
      reps smallint,
      duration_seconds integer,
      distance_m integer,
      rpe_target smallint,
      swapped_from_id text,
      protects text[]
    ),
    public.plan_sessions s
  where i.id = x.id
    and i.user_id = v_user
    and s.id = i.session_id
    and s.plan_id = v_proposal.plan_id;

  update public.coach_proposals
  set status = 'approved', decided_at = now(), result_job_id = p_job
  where id = p_proposal;
  return 'approved';
end;
$$;

-- Declines a pending proposal, or with p_expire marks it expired (it no longer fits the plan).
-- Returns the proposal's final status.
create or replace function public.reject_coach_proposal(p_proposal uuid, p_expire boolean default false)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  update public.coach_proposals
  set status = case when p_expire then 'expired' else 'rejected' end, decided_at = now()
  where id = p_proposal and user_id = (select auth.uid()) and status = 'pending'
  returning status into v_status;
  if v_status is null then
    select p.status into v_status from public.coach_proposals p
    where p.id = p_proposal and p.user_id = (select auth.uid());
  end if;
  if v_status is null then
    raise exception 'Proposal not found' using errcode = 'P0002';
  end if;
  return v_status;
end;
$$;

revoke all on function public.apply_coach_proposal(uuid, jsonb, jsonb, uuid) from public, anon;
revoke all on function public.reject_coach_proposal(uuid, boolean) from public, anon;
grant execute on function public.apply_coach_proposal(uuid, jsonb, jsonb, uuid) to authenticated;
grant execute on function public.reject_coach_proposal(uuid, boolean) to authenticated;

-- Weekly adaptations from the last two days that have no check-in yet, with the bounds of the
-- week they reviewed (in the owner's timezone). For the coach-checkin cron only.
create or replace function public.due_coach_checkins(p_limit integer default 50)
returns table (
  adaptation_id uuid,
  user_id uuid,
  plan_id uuid,
  week_index smallint,
  kind text,
  progressed smallint,
  eased smallint,
  week_from timestamptz,
  week_to timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    a.id,
    a.user_id,
    a.plan_id,
    a.week_index,
    a.kind,
    a.progressed,
    a.eased,
    (p.block_start + 7 * (a.week_index - 2))::timestamp at time zone tz.name,
    (p.block_start + 7 * (a.week_index - 1))::timestamp at time zone tz.name
  from public.plan_adaptations a
  join public.plans p on p.id = a.plan_id
  cross join lateral (select private.user_timezone(a.user_id) as name) tz
  where a.created_at > now() - interval '2 days'
    and not exists (select 1 from public.coach_threads t where t.adaptation_id = a.id)
  order by a.created_at
  limit least(greatest(p_limit, 1), 200);
$$;

-- Premium trainees with an active plan whom the coach may contact now: it is daytime where they
-- are and the coach has not reached out in the last 72 hours. The coachOutreach rules in
-- packages/domain decide whether there is anything to say.
create or replace function public.coach_outreach_candidates(p_limit integer default 50)
returns table (user_id uuid, plan_id uuid, block_start date, timezone text, local_date date)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.user_id, p.id, p.block_start, tz.name, (now() at time zone tz.name)::date
  from public.plans p
  cross join lateral (select private.user_timezone(p.user_id) as name) tz
  where p.status = 'active'
    and public.tier_of(p.user_id) = 'premium'
    and extract(hour from now() at time zone tz.name) between 10 and 19
    and not exists (
      select 1 from public.coach_messages m
      where m.user_id = p.user_id and m.kind = 'outreach' and m.created_at > now() - interval '72 hours'
    )
  order by p.updated_at
  limit least(greatest(p_limit, 1), 200);
$$;

revoke all on function public.due_coach_checkins(integer) from public, anon, authenticated;
revoke all on function public.coach_outreach_candidates(integer) from public, anon, authenticated;
grant execute on function public.due_coach_checkins(integer) to service_role;
grant execute on function public.coach_outreach_candidates(integer) to service_role;

-- Hourly, a few minutes after the quarter-hourly adapt-plans run, so new adaptations get their
-- check-in within the hour. The URL and secret come from Vault (see schedule_adapt_plans).
select cron.schedule(
  'coach-checkin',
  '7 * * * *',
  $$select private.invoke_edge_function('coach-checkin')$$
);
