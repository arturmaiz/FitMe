-- Audit log of AI calls: token usage for cost tracking and the per-user AI quota. Append-only for
-- users (insert and read their own rows, never update or delete), so the quota cannot be reset.
-- It holds no prompt or response text, only metadata.
create table public.ai_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- A job's first call is 'generate_plan' (it counts towards the monthly quota); its retry is not.
  purpose text not null check (purpose in ('generate_plan', 'generate_plan_retry')),
  model text not null check (char_length(model) <= 80),
  outcome text not null check (outcome in ('ok', 'invalid', 'refused', 'error')),
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  cache_read_tokens integer not null default 0 check (cache_read_tokens >= 0),
  latency_ms integer not null default 0 check (latency_ms >= 0),
  created_at timestamptz not null default now()
);

create index ai_requests_user_id_created_at_idx on public.ai_requests (user_id, created_at desc);

alter table public.ai_requests enable row level security;

revoke all on public.ai_requests from anon, authenticated;
grant select, insert on public.ai_requests to authenticated;

create policy "ai_requests: owner can read"
  on public.ai_requests for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "ai_requests: owner can insert"
  on public.ai_requests for insert to authenticated
  with check ((select auth.uid()) = user_id);
