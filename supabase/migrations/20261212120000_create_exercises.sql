-- The exercise catalog. Its rows are generated from packages/domain (`npm run db:catalog`), which is
-- the single source of truth; this table exists so plans and logs can reference exercise IDs with
-- foreign keys. Clients may only read it.
create table public.exercises (
  id text primary key check (id ~ '^[a-z0-9_]{2,80}$'),
  name text not null check (char_length(name) between 1 and 120),
  activity text not null check (
    activity in ('strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility')
  ),
  pattern text not null,
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  load text not null check (load in ('low', 'moderate', 'high')),
  stress_tags text[] not null default '{}',
  measure text not null check (measure in ('reps', 'time', 'distance')),
  -- Deferred, so a catalog upsert can insert linked exercises in any order.
  regression_id text references public.exercises (id) deferrable initially deferred,
  progression_id text references public.exercises (id) deferrable initially deferred,
  cues text[] not null default '{}',
  breathing text not null default '',
  common_mistakes text[] not null default '{}',
  animation_key text,
  is_premium boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index exercises_activity_idx on public.exercises (activity);
create index exercises_regression_id_idx on public.exercises (regression_id);
create index exercises_progression_id_idx on public.exercises (progression_id);

create trigger exercises_set_updated_at
  before update on public.exercises
  for each row execute function public.set_updated_at();

alter table public.exercises enable row level security;

revoke all on public.exercises from anon, authenticated;
grant select on public.exercises to authenticated;

-- Every signed-in user can read the whole catalog for now. Phase 9 (billing) narrows premium rows
-- to premium entitlements. Writes happen only through migrations.
create policy "exercises: signed-in users can read"
  on public.exercises for select to authenticated
  using (true);

-- Logged sets may now point at a catalog exercise. No existing row sets exercise_id.
alter table public.set_logs
  add constraint set_logs_exercise_id_fkey
  foreign key (exercise_id) references public.exercises (id) on delete restrict;

create index set_logs_exercise_id_idx on public.set_logs (exercise_id);
