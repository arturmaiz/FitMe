-- Training goals. Free tier uses one active goal; the UI and later Edge Functions enforce limits.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary_goal text not null check (
    primary_goal in ('muscle_gain', 'fat_loss', 'endurance', 'flexibility', 'general_fitness')
  ),
  target_date date,
  days_per_week smallint not null check (days_per_week between 1 and 7),
  minutes_per_session smallint not null check (minutes_per_session between 10 and 180),
  equipment text[] not null default '{}' check (
    equipment <@ array['none', 'dumbbells', 'barbell', 'kettlebell', 'bands', 'bench', 'pull_up_bar', 'mat', 'machines']::text[]
  ),
  preferred_activities text[] not null default '{}' check (
    preferred_activities <@ array['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility']::text[]
  ),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index goals_user_id_idx on public.goals (user_id);

create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

alter table public.goals enable row level security;

revoke all on public.goals from anon, authenticated;
grant select, insert, update, delete on public.goals to authenticated;

create policy "goals: owner can read"
  on public.goals for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "goals: owner can insert"
  on public.goals for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "goals: owner can update"
  on public.goals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "goals: owner can delete"
  on public.goals for delete to authenticated
  using ((select auth.uid()) = user_id);
