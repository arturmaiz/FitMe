-- Guided workouts (Phase 6): a log remembers the planned session it followed, and each set
-- remembers its catalog exercise, a pain report and the planned exercise it replaced. Pain flags
-- per exercise let the next plan avoid that movement pattern. A swap only happens after the user
-- reports pain, so `swapped_from_id` also records that the planned exercise hurt.

alter table public.workout_logs
  add column plan_session_id uuid;

-- Composite key: a log can only point at a session of the same user. Deleting the session keeps
-- the log and clears only the link.
alter table public.workout_logs
  add constraint workout_logs_plan_session_fk
  foreign key (plan_session_id, user_id)
  references public.plan_sessions (id, user_id)
  on delete set null (plan_session_id);

create index workout_logs_plan_session_id_idx on public.workout_logs (plan_session_id);

-- Until now no client wrote exercise_id, so every existing value is null and the key applies cleanly.
alter table public.set_logs
  add constraint set_logs_exercise_id_fk
  foreign key (exercise_id) references public.exercises (id) on delete restrict;

alter table public.set_logs
  add column pain_flag boolean not null default false,
  add column swapped_from_id text references public.exercises (id) on delete restrict;

create index set_logs_exercise_id_idx on public.set_logs (exercise_id);
create index set_logs_swapped_from_id_idx on public.set_logs (swapped_from_id);

-- Same contract as before (SECURITY INVOKER, idempotent on a client-generated id), now carrying
-- the new columns. Missing keys keep their defaults, so older clients still work.
create or replace function public.save_workout_log(workout jsonb, sets jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid := coalesce(nullif(workout ->> 'id', '')::uuid, gen_random_uuid());
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if jsonb_typeof(sets) is distinct from 'array' or jsonb_array_length(sets) > 200 then
    raise exception 'sets must be an array of at most 200 items' using errcode = '22023';
  end if;

  insert into public.workout_logs as w (
    id, user_id, activity, title, performed_at, duration_minutes, distance_km, rpe, mood,
    pain_flag, notes, plan_session_id
  )
  values (
    v_id,
    v_user,
    workout ->> 'activity',
    workout ->> 'title',
    coalesce((workout ->> 'performed_at')::timestamptz, now()),
    (workout ->> 'duration_minutes')::smallint,
    (workout ->> 'distance_km')::numeric,
    (workout ->> 'rpe')::smallint,
    (workout ->> 'mood')::smallint,
    coalesce((workout ->> 'pain_flag')::boolean, false),
    workout ->> 'notes',
    nullif(workout ->> 'plan_session_id', '')::uuid
  )
  on conflict (id) do update set
    activity = excluded.activity,
    title = excluded.title,
    performed_at = excluded.performed_at,
    duration_minutes = excluded.duration_minutes,
    distance_km = excluded.distance_km,
    rpe = excluded.rpe,
    mood = excluded.mood,
    pain_flag = excluded.pain_flag,
    notes = excluded.notes,
    plan_session_id = excluded.plan_session_id
  where w.user_id = v_user;

  if not found then
    raise exception 'Workout not found' using errcode = 'P0002';
  end if;

  delete from public.set_logs where workout_log_id = v_id and user_id = v_user;

  insert into public.set_logs (
    workout_log_id, user_id, exercise_id, exercise_name, set_number, reps, weight_kg,
    duration_seconds, rpe, pain_flag, swapped_from_id
  )
  select v_id, v_user, s.exercise_id, s.exercise_name, s.set_number, s.reps, s.weight_kg,
    s.duration_seconds, s.rpe, coalesce(s.pain_flag, false), s.swapped_from_id
  from jsonb_to_recordset(sets) as s (
    exercise_id text,
    exercise_name text,
    set_number smallint,
    reps smallint,
    weight_kg numeric,
    duration_seconds integer,
    rpe smallint,
    pain_flag boolean,
    swapped_from_id text
  );

  return v_id;
end;
$$;

revoke all on function public.save_workout_log(jsonb, jsonb) from public, anon;
grant execute on function public.save_workout_log(jsonb, jsonb) to authenticated;
