-- Push notifications (Phase 8). Devices register a Web Push subscription; the hourly
-- send-notifications cron reads each subscribed user's facts, lets the domain rules
-- (packages/domain/src/notifications) pick at most one message, and records it in
-- notification_log, which also deduplicates and caps frequency.

-- ── push_subscriptions ─────────────────────────────────────────────────────────────────────────
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://' and char_length(endpoint) <= 1024),
  p256dh text not null check (char_length(p256dh) between 80 and 100),
  auth text not null check (char_length(auth) between 16 and 32),
  user_agent text check (char_length(user_agent) <= 200),
  last_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

create trigger push_subscriptions_set_updated_at
  before update on public.push_subscriptions
  for each row execute function public.set_updated_at();

alter table public.push_subscriptions enable row level security;

-- Clients read and remove their own devices; they register through the function below, which
-- can move an endpoint between accounts (a shared device), something an insert policy can't.
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;

create policy "push_subscriptions: owner can read"
  on public.push_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "push_subscriptions: owner can delete"
  on public.push_subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Registers (or re-registers) this browser for the caller. An endpoint belongs to one browser
-- profile, so whoever registers it last owns it. Keeps at most 10 devices per user.
create or replace function public.register_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_user_agent text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
  values (v_user, p_endpoint, p_p256dh, p_auth, left(p_user_agent, 200))
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth,
        user_agent = excluded.user_agent
  returning id into v_id;

  delete from public.push_subscriptions s
  where s.user_id = v_user
    and s.id not in (
      select k.id from public.push_subscriptions k
      where k.user_id = v_user
      order by k.updated_at desc
      limit 10
    );

  return v_id;
end;
$$;

revoke all on function public.register_push_subscription(text, text, text, text) from public, anon;
grant execute on function public.register_push_subscription(text, text, text, text) to authenticated;

-- ── notification_prefs ─────────────────────────────────────────────────────────────────────────
-- No row means the defaults (DEFAULT_NOTIFICATION_PREFS in the domain package).
create table public.notification_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  inactivity boolean not null default true,
  weekly_recap boolean not null default true,
  milestone boolean not null default true,
  plan_ready boolean not null default true,
  quiet_start smallint not null default 21 check (quiet_start between 0 and 23),
  quiet_end smallint not null default 8 check (quiet_end between 0 and 23),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger notification_prefs_set_updated_at
  before update on public.notification_prefs
  for each row execute function public.set_updated_at();

alter table public.notification_prefs enable row level security;

revoke all on public.notification_prefs from anon, authenticated;
grant select, insert, update on public.notification_prefs to authenticated;

create policy "notification_prefs: owner can read"
  on public.notification_prefs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "notification_prefs: owner can insert"
  on public.notification_prefs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "notification_prefs: owner can update"
  on public.notification_prefs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── notification_log ───────────────────────────────────────────────────────────────────────────
-- Every message the cron sent (or tried to). The unique dedupe key is claimed before sending,
-- so a repeated or concurrent run never sends the same message twice.
create table public.notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('inactivity', 'weekly_recap', 'milestone', 'plan_ready')),
  dedupe_key text not null check (char_length(dedupe_key) <= 120),
  delivered smallint not null default 0 check (delivered >= 0),
  sent_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

create index notification_log_user_id_sent_at_idx on public.notification_log (user_id, sent_at desc);

alter table public.notification_log enable row level security;

revoke all on public.notification_log from anon, authenticated;
grant select on public.notification_log to authenticated;

create policy "notification_log: owner can read"
  on public.notification_log for select to authenticated
  using ((select auth.uid()) = user_id);

-- ── What the cron reads ────────────────────────────────────────────────────────────────────────
-- One row per user with at least one device, after p_after (keyset paging by user id), with the
-- facts chooseNotification needs, all in the user's local time.
create or replace function public.notification_facts(p_after uuid default null, p_limit integer default 200)
returns table (
  user_id uuid,
  local_hour integer,
  local_weekday integer,
  local_date date,
  idle_since date,
  week_sessions integer,
  week_minutes integer,
  milestone_id uuid,
  milestone_kind text,
  milestone_threshold integer,
  ready_plan_id uuid,
  sent_today integer,
  recent_keys text[],
  inactivity boolean,
  weekly_recap boolean,
  milestone boolean,
  plan_ready boolean,
  quiet_start smallint,
  quiet_end smallint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with users as (
    select distinct s.user_id
    from public.push_subscriptions s
    where p_after is null or s.user_id > p_after
    order by s.user_id
    limit least(greatest(p_limit, 1), 500)
  )
  select
    u.user_id,
    extract(hour from l.local_now)::integer,
    extract(isodow from l.local_now)::integer,
    l.local_now::date,
    coalesce(
      (select max(w.performed_at at time zone l.tz)::date
       from public.workout_logs w where w.user_id = u.user_id),
      (select p.block_start from public.plans p
       where p.user_id = u.user_id and p.status = 'active')
    ),
    (select count(*)::integer from public.workout_logs w
     where w.user_id = u.user_id
       and w.performed_at >= date_trunc('week', l.local_now) at time zone l.tz),
    (select coalesce(sum(w.duration_minutes), 0)::integer from public.workout_logs w
     where w.user_id = u.user_id
       and w.performed_at >= date_trunc('week', l.local_now) at time zone l.tz),
    m.id,
    m.kind,
    m.threshold,
    (select p.id from public.plans p
     join public.plan_jobs j on j.plan_id = p.id and j.reason = 'block_renewal'
     where p.user_id = u.user_id and p.status = 'active'
       and p.created_at > now() - interval '1 day'
     limit 1),
    (select count(*)::integer from public.notification_log n
     where n.user_id = u.user_id and n.sent_at >= date_trunc('day', l.local_now) at time zone l.tz),
    coalesce(
      (select array_agg(n.dedupe_key) from public.notification_log n
       where n.user_id = u.user_id and n.sent_at > now() - interval '35 days'),
      '{}'
    ),
    coalesce(np.inactivity, true),
    coalesce(np.weekly_recap, true),
    coalesce(np.milestone, true),
    coalesce(np.plan_ready, true),
    coalesce(np.quiet_start, 21::smallint),
    coalesce(np.quiet_end, 8::smallint)
  from users u
  cross join lateral (
    select private.user_timezone(u.user_id) as tz,
           now() at time zone private.user_timezone(u.user_id) as local_now
  ) l
  left join public.notification_prefs np on np.user_id = u.user_id
  left join lateral (
    select mi.id, mi.kind, mi.threshold
    from public.milestones mi
    where mi.user_id = u.user_id
      and mi.seen_at is null
      and mi.created_at > now() - interval '3 days'
    order by mi.achieved_at desc
    limit 1
  ) m on true
  order by u.user_id;
$$;

revoke all on function public.notification_facts(uuid, integer) from public, anon, authenticated;
grant execute on function public.notification_facts(uuid, integer) to service_role;

-- ── Schedule ───────────────────────────────────────────────────────────────────────────────────
-- Hourly, a few minutes past the hour, so every user is reached at a sensible local time. Uses the
-- Vault-backed caller from 20261216120200_schedule_adapt_plans.sql.
select cron.schedule(
  'send-notifications',
  '7 * * * *',
  $$select private.invoke_edge_function('send-notifications')$$
);
