-- A user's subscription tier. A missing row means Free. Users may only read their own row; only
-- the service role writes it (the Stripe webhook, Phase 9), so a tier can never be self-assigned.
create table public.entitlements (
  user_id uuid primary key references auth.users (id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'premium')),
  status text not null default 'active' check (
    status in ('active', 'trialing', 'past_due', 'canceled')
  ),
  current_period_end timestamptz,
  stripe_customer_id text unique check (char_length(stripe_customer_id) <= 255),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger entitlements_set_updated_at
  before update on public.entitlements
  for each row execute function public.set_updated_at();

alter table public.entitlements enable row level security;

revoke all on public.entitlements from anon, authenticated;
grant select on public.entitlements to authenticated;

create policy "entitlements: owner can read"
  on public.entitlements for select to authenticated
  using ((select auth.uid()) = user_id);

-- The tier that applies now: premium only while the subscription is in good standing.
create or replace function public.current_tier()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (
      select e.tier
      from public.entitlements e
      where e.user_id = (select auth.uid())
        and e.status in ('active', 'trialing')
        and (e.current_period_end is null or e.current_period_end > now())
    ),
    'free'
  );
$$;

revoke all on function public.current_tier() from public, anon;
grant execute on function public.current_tier() to authenticated;
