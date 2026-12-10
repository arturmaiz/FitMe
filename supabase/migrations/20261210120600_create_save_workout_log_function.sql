-- Saves a workout and replaces its sets in one transaction. SECURITY INVOKER: RLS still applies,
-- so a caller can only create or change their own workouts. The workout id may be client-generated.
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
    pain_flag, notes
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
    workout ->> 'notes'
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
    notes = excluded.notes
  where w.user_id = v_user;

  if not found then
    raise exception 'Workout not found' using errcode = 'P0002';
  end if;

  delete from public.set_logs where workout_log_id = v_id and user_id = v_user;

  insert into public.set_logs (
    workout_log_id, user_id, exercise_id, exercise_name, set_number, reps, weight_kg,
    duration_seconds, rpe
  )
  select v_id, v_user, s.exercise_id, s.exercise_name, s.set_number, s.reps, s.weight_kg,
    s.duration_seconds, s.rpe
  from jsonb_to_recordset(sets) as s (
    exercise_id text,
    exercise_name text,
    set_number smallint,
    reps smallint,
    weight_kg numeric,
    duration_seconds integer,
    rpe smallint
  );

  return v_id;
end;
$$;

revoke all on function public.save_workout_log(jsonb, jsonb) from public, anon;
grant execute on function public.save_workout_log(jsonb, jsonb) to authenticated;
