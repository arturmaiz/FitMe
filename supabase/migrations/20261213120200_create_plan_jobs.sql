-- Asynchronous plan-generation jobs. generate-plan creates one, returns its id at once, and reports
-- each stage here; the client follows it over Realtime to drive the loader.
--
-- Users can insert and update only their own jobs and can never delete them, so counting recent
-- rows is a rate limit nobody can reset. A job a user fiddles with only misreports to themselves.
create table public.plan_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  stage text not null default 'queued' check (
    stage in ('queued', 'analyzing', 'protecting', 'selecting', 'balancing', 'saving', 'done')
  ),
  reason text not null check (reason in ('onboarding', 'manual', 'injury_change', 'goal_change')),
  source text check (source in ('ai', 'rules')),
  plan_id uuid references public.plans (id) on delete set null,
  error text check (char_length(error) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index plan_jobs_user_id_created_at_idx on public.plan_jobs (user_id, created_at desc);
create index plan_jobs_plan_id_idx on public.plan_jobs (plan_id);

create trigger plan_jobs_set_updated_at
  before update on public.plan_jobs
  for each row execute function public.set_updated_at();

alter table public.plan_jobs enable row level security;

revoke all on public.plan_jobs from anon, authenticated;
grant select, insert on public.plan_jobs to authenticated;
grant update (status, stage, source, plan_id, error) on public.plan_jobs to authenticated;

create policy "plan_jobs: owner can read"
  on public.plan_jobs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "plan_jobs: owner can insert"
  on public.plan_jobs for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'queued' and stage = 'queued');

create policy "plan_jobs: owner can update"
  on public.plan_jobs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Realtime: stage changes stream to the job's owner (Realtime applies the RLS policies above).
alter publication supabase_realtime add table public.plan_jobs;
