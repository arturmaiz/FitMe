-- Push notifications (Phase 8). Devices register a Web Push subscription; the hourly
-- send-notifications cron decides, per user and local hour, what (if anything) to send. The rules
-- and the copy live in packages/domain/src/notifications; these tables only store devices,
-- preferences and what was sent.

-- ── Devices ───────────────────────────────────────────────────────────────────────────────────
-- The endpoint must belong to a known push service (mirrors PUSH_ENDPOINT_PATTERN in the domain),
-- because the cron POSTs to it: an open list would let anyone make the server call any URL.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique check (
    char_length(endpoint) <= 1024
    and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|[a-z0-9-]+\.push\.apple\.com)/[!-~]+$'
  ),
  -- The browser's P-256 public key (65 bytes) and auth secret (16 bytes), base64url.
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}={0,2}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,32}={0,2}$'),
  user_agent text check (char_length(user_agent) <= 200),
  last_success_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

create trigger push_subscriptions_set_updated_at
  before update on public.push_subscriptions
  for each row execute function public.set_updated_at();

alter table public.push_subscriptions enable row level security;

-- Users see and remove their devices; they add them only through register_push_subscription.
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;

create policy "push_subscriptions: owner can read"
  on public.push_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "push_subscriptions: owner can delete"
  on public.push_subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Saves this device's subscription for the caller. An endpoint is one browser profile, so if it
-- was registered by another account (someone signed out and back in as someone else), it moves to
-- the caller: only the browser holding the subscription can present its endpoint. A user keeps at
-- most 10 devices; the oldest go first.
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
  set
    user_id = excluded.user_id,
    p256dh = excluded.p256dh,
    auth = excluded.auth,
    user_agent = excluded.user_agent,
    last_success_at = null
  returning id into v_id;

  delete from public.push_subscriptions s
  where s.user_id = v_user
    and s.id in (
      select o.id from public.push_subscriptions o
      where o.user_id = v_user
      order by o.updated_at desc, o.id
      offset 10
    );

  return v_id;
end;
$$;

revoke all on function public.register_push_subscription(text, text, text, text) from public, anon;
grant execute on function public.register_push_subscription(text, text, text, text) to authenticated;

-- ── Preferences ───────────────────────────────────────────────────────────────────────────────
-- No row means the defaults (DEFAULT_NOTIFICATION_PREFS in the domain; keep them in sync).
create table public.notification_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  inactivity boolean not null default true,
  weekly_recap boolean not null default true,
  milestone boolean not null default true,
  plan_ready boolean not null default true,
  quiet_start smallint not null default 21 check (quiet_start between 0 and 23),
  quiet_end smallint not null default 8 check (quiet_end between 0 and 23),
  reminder_hour smallint not null default 18 check (reminder_hour between 0 and 23),
  frequency text not null default 'normal' check (frequency in ('normal', 'low')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger notification_prefs_set_updated_at
  before update on public.notification_prefs
  for each row execute function public.set_updated_at();

alter table public.notification_prefs enable row level security;

revoke all on public.notification_prefs from anon, authenticated;
grant select, insert on public.notification_prefs to authenticated;
grant update (
  inactivity, weekly_recap, milestone, plan_ready, quiet_start, quiet_end, reminder_hour, frequency
) on public.notification_prefs to authenticated;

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

-- ── What was sent ─────────────────────────────────────────────────────────────────────────────
-- The cron claims a message by inserting its dedupe key before sending, so a retried or
-- overlapping run never sends it twice. Rows also feed the frequency caps. Service role writes.
create table public.notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('inactivity', 'weekly_recap', 'milestone', 'plan_ready')),
  dedupe_key text not null check (char_length(dedupe_key) <= 120),
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

create index notification_log_user_id_created_at_idx
  on public.notification_log (user_id, created_at desc);

alter table public.notification_log enable row level security;

revoke all on public.notification_log from anon, authenticated;
grant select on public.notification_log to authenticated;

create policy "notification_log: owner can read"
  on public.notification_log for select to authenticated
  using ((select auth.uid()) = user_id);

-- ── The cron's view of each user ──────────────────────────────────────────────────────────────
-- One row per user with a device, paged by user id: the local clock, saved preferences (null for
-- the defaults), activity, what was sent recently, and anything waiting to be announced.
create or replace function public.notification_candidates(
  p_after uuid default null,
  p_limit integer default 200
)
returns table (
  user_id uuid,
  local_date date,
  local_hour smallint,
  iso_weekday smallint,
  week_start date,
  prefs jsonb,
  last_active_date date,
  week_sessions integer,
  week_minutes integer,
  sent_last_24h integer,
  sent_last_7d integer,
  milestone_id uuid,
  milestone_kind text,
  milestone_threshold integer,
  renewed_plan_id uuid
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
    l.local_now::date,
    extract(hour from l.local_now)::smallint,
    extract(isodow from l.local_now)::smallint,
    date_trunc('week', l.local_now)::date,
    to_jsonb(np) - 'user_id' - 'created_at' - 'updated_at',
    coalesce(
      (lw.last_at at time zone z.tz)::date,
      (p.onboarding_completed_at at time zone z.tz)::date
    ),
    coalesce(wk.sessions, 0)::integer,
    coalesce(wk.minutes, 0)::integer,
    coalesce(sent.last_24h, 0)::integer,
    coalesce(sent.last_7d, 0)::integer,
    ms.id,
    ms.kind,
    ms.threshold,
    rp.id
  from users u
  cross join lateral (select private.user_timezone(u.user_id) as tz) z
  cross join lateral (select now() at time zone z.tz as local_now) l
  left join public.profiles p on p.id = u.user_id
  left join public.notification_prefs np on np.user_id = u.user_id
  left join lateral (
    select max(w.performed_at) as last_at
    from public.workout_logs w
    where w.user_id = u.user_id
  ) lw on true
  left join lateral (
    select count(*) as sessions, sum(coalesce(w.duration_minutes, 0)) as minutes
    from public.workout_logs w
    where w.user_id = u.user_id
      and w.performed_at >= date_trunc('week', l.local_now) at time zone z.tz
  ) wk on true
  left join lateral (
    select
      count(*) filter (where n.created_at > now() - interval '24 hours') as last_24h,
      count(*) as last_7d
    from public.notification_log n
    where n.user_id = u.user_id and n.status = 'sent' and n.created_at > now() - interval '7 days'
  ) sent on true
  left join lateral (
    select m.id, m.kind, m.threshold
    from public.milestones m
    where m.user_id = u.user_id
      and m.achieved_at > now() - interval '7 days'
      and not exists (
        select 1 from public.notification_log n
        where n.user_id = u.user_id and n.dedupe_key = 'milestone:' || m.id
      )
    order by m.achieved_at, m.id
    limit 1
  ) ms on true
  left join lateral (
    select pl.id
    from public.plans pl
    join public.plan_jobs j
      on j.plan_id = pl.id and j.reason = 'block_renewal' and j.status = 'done'
    where pl.user_id = u.user_id
      and pl.status = 'active'
      and pl.created_at > now() - interval '3 days'
      and not exists (
        select 1 from public.notification_log n
        where n.user_id = u.user_id and n.dedupe_key = 'plan_ready:' || pl.id
      )
    limit 1
  ) rp on true
  order by u.user_id;
$$;

revoke all on function public.notification_candidates(uuid, integer) from public, anon, authenticated;
grant execute on function public.notification_candidates(uuid, integer) to service_role;

-- ── Schedules ─────────────────────────────────────────────────────────────────────────────────
-- Hourly, a few minutes past, so each user is reached at their own local hour. Uses the Vault
-- secrets described in 20261216120200_schedule_adapt_plans.sql.
select cron.schedule(
  'send-notifications',
  '5 * * * *',
  $$select private.invoke_edge_function('send-notifications')$$
);

-- The log only needs to outlive the dedupe windows (at most 45 days of inactivity).
select cron.schedule(
  'prune-notification-log',
  '17 3 * * *',
  $$delete from public.notification_log where created_at < now() - interval '90 days'$$
);
