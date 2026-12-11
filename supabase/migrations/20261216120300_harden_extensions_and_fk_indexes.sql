-- Clears what Supabase's database advisors flag that a migration can fix.
--
-- 1. pg_net was created in the public schema (lint 0014, extension_in_public). pg_net is not
--    relocatable, so it is dropped and created again in the extensions schema. Its functions and
--    tables always live in the net schema, so net.http_post keeps the same name and
--    private.invoke_edge_function needs no change. The drop clears pg_net's own request queue and
--    response log; at worst one in-flight adapt-plans call is lost, and the next 15-minute run
--    picks the work up.
drop extension if exists pg_net;
create extension pg_net with schema extensions;

-- 2. Composite foreign keys without a covering index (lint 0001, unindexed_foreign_keys). Each
--    child table links to its parent by (id, user_id), and the single-column indexes do not cover
--    that pair, so deletes on the parent scan the child table.
create index plan_sessions_plan_id_user_id_idx on public.plan_sessions (plan_id, user_id);
create index plan_items_session_id_user_id_idx on public.plan_items (session_id, user_id);
create index plan_adaptations_plan_id_user_id_idx on public.plan_adaptations (plan_id, user_id);

-- The new pair index starts with plan_session_id, so it also serves every lookup the old
-- single-column index did.
create index workout_logs_plan_session_id_user_id_idx
  on public.workout_logs (plan_session_id, user_id);
drop index public.workout_logs_plan_session_id_idx;
