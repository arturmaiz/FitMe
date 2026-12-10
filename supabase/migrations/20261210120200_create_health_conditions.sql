-- Injuries and health conditions. Special-category health data: owner-only access.
create table public.health_conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body_region text not null check (
    body_region in ('shoulder', 'knee', 'lower_back', 'hip', 'wrist', 'ankle', 'neck', 'elbow')
  ),
  side text not null default 'both' check (side in ('left', 'right', 'both')),
  condition_type text not null check (
    condition_type in ('acute_injury', 'chronic_pain', 'post_surgery', 'mobility_limit', 'other')
  ),
  severity smallint not null check (severity between 1 and 3),
  notes text check (char_length(notes) <= 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index health_conditions_user_id_idx on public.health_conditions (user_id);

create trigger health_conditions_set_updated_at
  before update on public.health_conditions
  for each row execute function public.set_updated_at();

alter table public.health_conditions enable row level security;

revoke all on public.health_conditions from anon, authenticated;
grant select, insert, update, delete on public.health_conditions to authenticated;

create policy "health_conditions: owner can read"
  on public.health_conditions for select to authenticated
  using ((select auth.uid()) = user_id);

-- Health data may be stored only after the user has given explicit consent on their profile.
create policy "health_conditions: owner can insert after consent"
  on public.health_conditions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid()) and profiles.health_consent_at is not null
    )
  );

create policy "health_conditions: owner can update"
  on public.health_conditions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "health_conditions: owner can delete"
  on public.health_conditions for delete to authenticated
  using ((select auth.uid()) = user_id);
