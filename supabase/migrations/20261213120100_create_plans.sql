-- Training plans: a versioned weekly template (sessions by weekday) for a 4-week block.
-- Plans are written only through save_generated_plan(), called by the generate-plan Edge Function
-- after the safety engine and validator have approved them. RLS keeps every row owner-only.
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id uuid references public.goals (id) on delete set null,
  version integer not null check (version >= 1),
  status text not null default 'active' check (status in ('active', 'archived')),
  source text not null check (source in ('ai', 'rules')),
  rationale text not null check (char_length(rationale) between 1 and 800),
  is_conservative boolean not null default false,
  block_start date not null default current_date,
  block_end date not null,
  week_index smallint not null default 1 check (week_index between 1 and 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, version),
  check (block_end > block_start)
);

-- At most one active plan per user.
create unique index plans_one_active_per_user_idx on public.plans (user_id) where status = 'active';
create index plans_goal_id_idx on public.plans (goal_id);

create trigger plans_set_updated_at
  before update on public.plans
  for each row execute function public.set_updated_at();

alter table public.plans enable row level security;

revoke all on public.plans from anon, authenticated;
grant select, insert, update on public.plans to authenticated;

create policy "plans: owner can read"
  on public.plans for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "plans: owner can insert"
  on public.plans for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "plans: owner can update"
  on public.plans for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table public.plan_sessions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  day_of_week smallint not null check (day_of_week between 1 and 7),
  title text not null check (char_length(title) between 1 and 60),
  focus text not null check (focus in ('strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility')),
  estimated_minutes smallint not null check (estimated_minutes between 1 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (plan_id, day_of_week),
  -- The composite key guarantees a session always belongs to a plan of the same user.
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

create index plan_sessions_user_id_idx on public.plan_sessions (user_id);

create trigger plan_sessions_set_updated_at
  before update on public.plan_sessions
  for each row execute function public.set_updated_at();

alter table public.plan_sessions enable row level security;

revoke all on public.plan_sessions from anon, authenticated;
grant select, insert on public.plan_sessions to authenticated;

create policy "plan_sessions: owner can read"
  on public.plan_sessions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "plan_sessions: owner can insert"
  on public.plan_sessions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null check (position between 0 and 50),
  section text not null check (section in ('warmup', 'main', 'cooldown')),
  exercise_id text not null references public.exercises (id) on delete restrict,
  sets smallint not null check (sets between 1 and 10),
  reps smallint check (reps between 1 and 50),
  duration_seconds integer check (duration_seconds between 10 and 5400),
  distance_m integer check (distance_m between 100 and 42195),
  rpe_target smallint not null check (rpe_target between 1 and 10),
  rest_seconds smallint not null check (rest_seconds between 0 and 600),
  notes text check (char_length(notes) <= 200),
  -- The exercise this one replaced to protect an injury, and the regions it protects.
  swapped_from_id text references public.exercises (id) on delete restrict,
  protects text[] not null default '{}' check (
    protects <@ array['shoulder', 'knee', 'lower_back', 'hip', 'wrist', 'ankle', 'neck', 'elbow']::text[]
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, position),
  check (num_nonnulls(reps, duration_seconds, distance_m) = 1),
  foreign key (session_id, user_id) references public.plan_sessions (id, user_id) on delete cascade
);

create index plan_items_user_id_idx on public.plan_items (user_id);
create index plan_items_exercise_id_idx on public.plan_items (exercise_id);
create index plan_items_swapped_from_id_idx on public.plan_items (swapped_from_id);

create trigger plan_items_set_updated_at
  before update on public.plan_items
  for each row execute function public.set_updated_at();

alter table public.plan_items enable row level security;

revoke all on public.plan_items from anon, authenticated;
grant select, insert on public.plan_items to authenticated;

create policy "plan_items: owner can read"
  on public.plan_items for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "plan_items: owner can insert"
  on public.plan_items for insert to authenticated
  with check ((select auth.uid()) = user_id);
