-- The AI coach (Phase 9). Conversations, plan-change proposals and the coach's short memory of
-- each trainee. Every table is owner-only. The coach-chat and coach-proposal functions write with
-- the caller's RLS-scoped client; the coach-checkin cron writes with the service role.
--
-- Like the plan tables, a user could technically insert rows into their own conversation; that
-- only affects that user, and their allowance is counted from ai_requests, which they can't
-- reset. Plan changes are never written from here directly: apply_coach_proposal() only takes a
-- plan the coach-proposal function has re-validated against the safety allowlist.

alter table public.ai_requests drop constraint ai_requests_purpose_check;
alter table public.ai_requests add constraint ai_requests_purpose_check check (
  purpose in (
    'generate_plan', 'generate_plan_retry', 'coach_chat', 'coach_checkin', 'coach_outreach'
  )
);
create index ai_requests_user_id_purpose_created_at_idx
  on public.ai_requests (user_id, purpose, created_at desc);

-- A rebuild the trainee approved from a coach proposal.
alter table public.plan_jobs drop constraint plan_jobs_reason_check;
alter table public.plan_jobs add constraint plan_jobs_reason_check check (
  reason in ('onboarding', 'manual', 'injury_change', 'goal_change', 'block_renewal', 'coach')
);

create table public.coach_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('chat', 'checkin', 'outreach')),
  -- The weekly adaptation a check-in reviews; unique, so a week is reviewed once.
  adaptation_id uuid unique references public.plan_adaptations (id) on delete set null,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index coach_threads_user_id_kind_idx on public.coach_threads (user_id, kind, last_message_at desc);

create trigger coach_threads_set_updated_at
  before update on public.coach_threads
  for each row execute function public.set_updated_at();

alter table public.coach_threads enable row level security;

revoke all on public.coach_threads from anon, authenticated;
grant select, insert, update on public.coach_threads to authenticated;

create policy "coach_threads: owner can read"
  on public.coach_threads for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "coach_threads: owner can insert"
  on public.coach_threads for insert to authenticated
  with check ((select auth.uid()) = user_id and adaptation_id is null);

create policy "coach_threads: owner can update"
  on public.coach_threads for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Messages. A trainee's message keeps the id the client generated, so a retried send is the
-- same row. `trigger` and `trigger_key` record why the coach reached out, for de-duplication.
create table public.coach_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'coach')),
  kind text not null default 'chat' check (kind in ('chat', 'checkin', 'outreach', 'safety')),
  content text not null check (char_length(content) between 1 and 8000),
  trigger text check (
    trigger in ('repeated_pain', 'missed_sessions', 'stalled_lift', 'strong_week')
  ),
  trigger_key text check (char_length(trigger_key) <= 80),
  created_at timestamptz not null default now(),
  foreign key (thread_id, user_id) references public.coach_threads (id, user_id) on delete cascade
);

create index coach_messages_user_id_created_at_idx on public.coach_messages (user_id, created_at desc);
create index coach_messages_thread_id_user_id_idx on public.coach_messages (thread_id, user_id);

alter table public.coach_messages enable row level security;

revoke all on public.coach_messages from anon, authenticated;
grant select, insert on public.coach_messages to authenticated;

create policy "coach_messages: owner can read"
  on public.coach_messages for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "coach_messages: owner can insert"
  on public.coach_messages for insert to authenticated
  with check ((select auth.uid()) = user_id);

alter publication supabase_realtime add table public.coach_messages;

-- Plan changes the coach proposed. Nothing changes until the trainee approves; the decision goes
-- through the functions below, never a direct update.
create table public.coach_proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  message_id uuid not null references public.coach_messages (id) on delete cascade,
  plan_id uuid not null,
  kind text not null check (
    kind in ('swap_exercise', 'adjust_item', 'move_session', 'add_deload', 'rebuild_block')
  ),
  change jsonb not null check (jsonb_typeof(change) = 'object'),
  -- Before/after lines for the card, from packages/domain/src/coach/applyPlanChange.ts.
  diff jsonb not null default '[]' check (jsonb_typeof(diff) = 'array'),
  reason text not null check (char_length(reason) between 1 and 400),
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected', 'expired')
  ),
  expires_at timestamptz not null default now() + interval '7 days',
  decided_at timestamptz,
  result_job_id uuid references public.plan_jobs (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (plan_id, user_id) references public.plans (id, user_id) on delete cascade
);

create index coach_proposals_user_id_created_at_idx on public.coach_proposals (user_id, created_at desc);
create index coach_proposals_message_id_idx on public.coach_proposals (message_id);
create index coach_proposals_plan_id_user_id_idx on public.coach_proposals (plan_id, user_id);
create index coach_proposals_result_job_id_idx on public.coach_proposals (result_job_id);

create trigger coach_proposals_set_updated_at
  before update on public.coach_proposals
  for each row execute function public.set_updated_at();

alter table public.coach_proposals enable row level security;

revoke all on public.coach_proposals from anon, authenticated;
grant select, insert on public.coach_proposals to authenticated;

create policy "coach_proposals: owner can read"
  on public.coach_proposals for select to authenticated
  using ((select auth.uid()) = user_id);

-- Only pending proposals may be created; plan changes are premium (`coach_plan_changes`).
create policy "coach_proposals: premium owner can insert"
  on public.coach_proposals for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and (select public.current_tier()) = 'premium'
  );

-- The coach's memory: a short summary it rewrites after conversations. The trainee can read and
-- clear it.
create table public.coach_notes (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  notes text not null default '' check (char_length(notes) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger coach_notes_set_updated_at
  before update on public.coach_notes
  for each row execute function public.set_updated_at();

alter table public.coach_notes enable row level security;

revoke all on public.coach_notes from anon, authenticated;
grant select, insert, update, delete on public.coach_notes to authenticated;

create policy "coach_notes: owner can read"
  on public.coach_notes for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "coach_notes: owner can insert"
  on public.coach_notes for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "coach_notes: owner can update"
  on public.coach_notes for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "coach_notes: owner can clear"
  on public.coach_notes for delete to authenticated
  using ((select auth.uid()) = user_id);
