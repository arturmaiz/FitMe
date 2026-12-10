-- Completed workouts and their sets. IDs may be client-generated so offline sync is idempotent.
-- `exercise_id` gets a foreign key to the exercise catalog when that table lands (Phase 4).
create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  activity text not null check (
    activity in ('strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility')
  ),
  title text not null check (char_length(title) between 1 and 120),
  performed_at timestamptz not null default now(),
  duration_minutes smallint check (duration_minutes between 1 and 600),
  distance_km numeric(6, 2) check (distance_km between 0 and 1000),
  rpe smallint check (rpe between 1 and 10),
  mood smallint check (mood between 1 and 5),
  pain_flag boolean not null default false,
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index workout_logs_user_id_performed_at_idx on public.workout_logs (user_id, performed_at desc);

create trigger workout_logs_set_updated_at
  before update on public.workout_logs
  for each row execute function public.set_updated_at();

alter table public.workout_logs enable row level security;

revoke all on public.workout_logs from anon, authenticated;
grant select, insert, update, delete on public.workout_logs to authenticated;

create policy "workout_logs: owner can read"
  on public.workout_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "workout_logs: owner can insert"
  on public.workout_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "workout_logs: owner can update"
  on public.workout_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "workout_logs: owner can delete"
  on public.workout_logs for delete to authenticated
  using ((select auth.uid()) = user_id);

create table public.set_logs (
  id uuid primary key default gen_random_uuid(),
  workout_log_id uuid not null,
  user_id uuid not null default auth.uid(),
  exercise_id text check (char_length(exercise_id) <= 80),
  exercise_name text not null check (char_length(exercise_name) between 1 and 120),
  set_number smallint not null check (set_number between 1 and 50),
  reps smallint check (reps between 0 and 1000),
  weight_kg numeric(6, 2) check (weight_kg between 0 and 1000),
  duration_seconds integer check (duration_seconds between 0 and 36000),
  rpe smallint check (rpe between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- The composite key guarantees a set always belongs to a workout of the same user.
  foreign key (workout_log_id, user_id)
    references public.workout_logs (id, user_id) on delete cascade
);

create index set_logs_workout_log_id_idx on public.set_logs (workout_log_id, user_id);
create index set_logs_user_id_idx on public.set_logs (user_id);

create trigger set_logs_set_updated_at
  before update on public.set_logs
  for each row execute function public.set_updated_at();

alter table public.set_logs enable row level security;

revoke all on public.set_logs from anon, authenticated;
grant select, insert, update, delete on public.set_logs to authenticated;

create policy "set_logs: owner can read"
  on public.set_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "set_logs: owner can insert"
  on public.set_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "set_logs: owner can update"
  on public.set_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "set_logs: owner can delete"
  on public.set_logs for delete to authenticated
  using ((select auth.uid()) = user_id);
