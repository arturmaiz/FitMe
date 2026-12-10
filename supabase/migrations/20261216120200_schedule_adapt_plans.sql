-- Schedules the adapt-plans Edge Function. pg_cron fires it every 15 minutes; each run adapts the
-- plans whose week has ended (in their owner's timezone) within its time budget, so a big backlog
-- drains over a few runs and one failure never stops the rest.
--
-- The function URL and the shared secret live in Supabase Vault, never in a migration:
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<the CRON_SECRET function secret>', 'cron_secret');
-- Until both exist the job logs a warning and does nothing.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Calls an Edge Function with the cron secret. Owner-only; reached through pg_cron.
create or replace function private.invoke_edge_function(p_name text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if p_name !~ '^[a-z0-9-]{1,64}$' then
    raise exception 'Invalid function name' using errcode = '22023';
  end if;
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'project_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'cron_secret';
  if v_url is null or v_secret is null then
    raise warning 'invoke_edge_function(%): the project_url and cron_secret Vault secrets are not set', p_name;
    return null;
  end if;
  return net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/' || p_name,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 150000
  );
end;
$$;

revoke all on function private.invoke_edge_function(text) from public, authenticated, service_role;

select cron.schedule(
  'adapt-plans',
  '*/15 * * * *',
  $$select private.invoke_edge_function('adapt-plans')$$
);
