-- Body-weight history (one entry per user per day).
create table public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg numeric(5, 1) not null check (weight_kg between 20 and 400),
  body_fat_pct numeric(4, 1) check (body_fat_pct between 2 and 70),
  notes text check (char_length(notes) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, measured_on)
);

create trigger body_metrics_set_updated_at
  before update on public.body_metrics
  for each row execute function public.set_updated_at();

alter table public.body_metrics enable row level security;

revoke all on public.body_metrics from anon, authenticated;
grant select, insert, update, delete on public.body_metrics to authenticated;

create policy "body_metrics: owner can read"
  on public.body_metrics for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "body_metrics: owner can insert"
  on public.body_metrics for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "body_metrics: owner can update"
  on public.body_metrics for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "body_metrics: owner can delete"
  on public.body_metrics for delete to authenticated
  using ((select auth.uid()) = user_id);
