/**
 * @hayde/domain: pure business logic shared by apps/web and supabase/functions.
 *
 * Rules: no React, no Supabase client, no Deno or browser globals. Everything here must run
 * unchanged under Vite (browser) and Deno (Edge Functions).
 */
export * from './catalog/index.ts';
export * from './coach/index.ts';
export * from './entitlements/index.ts';
export * from './nutrition/index.ts';
export * from './notifications/index.ts';
export * from './planner/index.ts';
export * from './progress/index.ts';
export * from './progression/index.ts';
export * from './safety/index.ts';
export * from './schemas/index.ts';
