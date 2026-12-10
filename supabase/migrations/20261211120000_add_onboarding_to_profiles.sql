-- Onboarding progress and the PAR-Q+ style health screen, stored on the profile.
--
-- onboarding_step / onboarding_draft: the wizard saves after every step so a reload never loses
--   answers. The draft holds only non-health answers (goal, activities, schedule, equipment).
-- parq_answers: special-category health data, so it may exist only while health consent is given.
--   Withdrawing consent erases it (trigger below).
alter table public.profiles
  add column onboarding_step smallint not null default 0 check (onboarding_step between 0 and 10),
  add column onboarding_draft jsonb not null default '{}'::jsonb check (
    jsonb_typeof(onboarding_draft) = 'object' and pg_column_size(onboarding_draft) <= 4096
  ),
  add column onboarding_completed_at timestamptz,
  add column parq_answers jsonb check (
    parq_answers is null
    or (jsonb_typeof(parq_answers) = 'object' and pg_column_size(parq_answers) <= 1024)
  ),
  add column parq_completed_at timestamptz,
  add constraint profiles_parq_requires_consent
    check (parq_answers is null or health_consent_at is not null);

-- Users who already set a goal before onboarding existed have effectively onboarded.
update public.profiles p
set onboarding_completed_at = now()
where exists (select 1 from public.goals g where g.user_id = p.id);

-- Withdrawing health consent erases the health screen in the same update.
create or replace function public.clear_health_screen_without_consent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.health_consent_at is null then
    new.parq_answers := null;
    new.parq_completed_at := null;
  end if;
  return new;
end;
$$;

revoke all on function public.clear_health_screen_without_consent() from public, anon, authenticated;

create trigger profiles_clear_health_screen_without_consent
  before update on public.profiles
  for each row execute function public.clear_health_screen_without_consent();

-- Finishes onboarding in one transaction: the draft goal becomes the single active goal and the
-- profile is marked as onboarded. SECURITY INVOKER, so RLS and the table constraints still apply.
create or replace function public.complete_onboarding(goal jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_goal_id uuid;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if jsonb_typeof(goal) is distinct from 'object' then
    raise exception 'goal must be an object' using errcode = '22023';
  end if;

  update public.goals set is_active = false where user_id = v_user and is_active;

  insert into public.goals (
    user_id, primary_goal, target_date, days_per_week, minutes_per_session, equipment,
    preferred_activities, is_active
  )
  select
    v_user, g.primary_goal, g.target_date, g.days_per_week, g.minutes_per_session,
    coalesce(g.equipment, '{}'), coalesce(g.preferred_activities, '{}'), true
  from jsonb_to_record(goal) as g (
    primary_goal text,
    target_date date,
    days_per_week smallint,
    minutes_per_session smallint,
    equipment text[],
    preferred_activities text[]
  )
  returning id into v_goal_id;

  update public.profiles
  set onboarding_completed_at = now(), onboarding_draft = '{}'::jsonb
  where id = v_user;

  return v_goal_id;
end;
$$;

revoke all on function public.complete_onboarding(jsonb) from public, anon;
grant execute on function public.complete_onboarding(jsonb) to authenticated;
