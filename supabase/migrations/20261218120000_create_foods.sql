-- The food catalog (Phase 10, nutrition). Generic foods are generated from packages/domain
-- (`npm run db:foods`), which is the single source of truth for them. Branded foods found by a
-- barcode are cached here by the food-barcode Edge Function (source 'off', Open Food Facts) so a
-- barcode is fetched from the outside only once. Nutrients are per 100 g (or 100 ml).
-- Clients may only read it.

create extension if not exists pg_trgm with schema extensions;

create table public.foods (
  id text primary key check (id ~ '^[a-z0-9_]{2,80}$'),
  name text not null check (char_length(name) between 1 and 160),
  brand text check (char_length(brand) <= 120),
  category text check (
    category in (
      'fruit', 'vegetable', 'grain', 'protein', 'dairy', 'legume', 'nuts_seeds', 'fat_oil',
      'snack', 'drink', 'condiment', 'prepared'
    )
  ),
  source text not null default 'generic' check (source in ('generic', 'off')),
  barcode text unique check (barcode ~ '^\d{8,14}$'),
  unit text not null default 'g' check (unit in ('g', 'ml')),
  kcal numeric(6, 1) not null check (kcal between 0 and 900),
  protein_g numeric(5, 1) not null check (protein_g between 0 and 100),
  carbs_g numeric(5, 1) not null check (carbs_g between 0 and 100),
  fat_g numeric(5, 1) not null check (fat_g between 0 and 100),
  fiber_g numeric(5, 1) check (fiber_g between 0 and 100),
  sugar_g numeric(5, 1) check (sugar_g between 0 and 100),
  sodium_mg numeric(7, 1) check (sodium_mg between 0 and 40000),
  serving_g numeric(6, 1) check (serving_g > 0 and serving_g <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (source <> 'off' or barcode is not null)
);

-- Substring search on names ("yog" finds "Greek yogurt").
create index foods_name_trgm_idx on public.foods using gin (name extensions.gin_trgm_ops);

create trigger foods_set_updated_at
  before update on public.foods
  for each row execute function public.set_updated_at();

alter table public.foods enable row level security;

revoke all on public.foods from anon, authenticated;
grant select on public.foods to authenticated;

create policy "foods: signed-in users can read"
  on public.foods for select to authenticated
  using (true);

-- Every barcode lookup a user makes, for the per-user rate limit. Append-only for users, so the
-- limit can't be reset; it holds only the barcode and whether it was found.
create table public.barcode_lookups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  barcode text not null check (barcode ~ '^\d{8,14}$'),
  is_found boolean not null,
  created_at timestamptz not null default now()
);

create index barcode_lookups_user_id_created_at_idx
  on public.barcode_lookups (user_id, created_at desc);

alter table public.barcode_lookups enable row level security;

revoke all on public.barcode_lookups from anon, authenticated;
grant select, insert on public.barcode_lookups to authenticated;

create policy "barcode_lookups: owner can read"
  on public.barcode_lookups for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "barcode_lookups: owner can insert"
  on public.barcode_lookups for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Writes a product fetched from Open Food Facts into the shared cache. Only the food-barcode
-- function may call it (with the service role): users can never write catalog rows, so one user
-- can't plant wrong numbers for everyone else.
create or replace function public.cache_barcode_food(
  p_barcode text,
  p_name text,
  p_brand text,
  p_unit text,
  p_kcal numeric,
  p_protein_g numeric,
  p_carbs_g numeric,
  p_fat_g numeric,
  p_fiber_g numeric,
  p_sugar_g numeric,
  p_sodium_mg numeric,
  p_serving_g numeric
)
returns text
language sql
security invoker
set search_path = ''
as $$
  insert into public.foods (
    id, name, brand, source, barcode, unit, kcal, protein_g, carbs_g, fat_g, fiber_g, sugar_g,
    sodium_mg, serving_g
  )
  values (
    'off_' || p_barcode, p_name, p_brand, 'off', p_barcode, p_unit, p_kcal, p_protein_g,
    p_carbs_g, p_fat_g, p_fiber_g, p_sugar_g, p_sodium_mg, p_serving_g
  )
  on conflict (id) do update set
    name = excluded.name,
    brand = excluded.brand,
    unit = excluded.unit,
    kcal = excluded.kcal,
    protein_g = excluded.protein_g,
    carbs_g = excluded.carbs_g,
    fat_g = excluded.fat_g,
    fiber_g = excluded.fiber_g,
    sugar_g = excluded.sugar_g,
    sodium_mg = excluded.sodium_mg,
    serving_g = excluded.serving_g
  returning id;
$$;

revoke all on function public.cache_barcode_food(
  text, text, text, text, numeric, numeric, numeric, numeric, numeric, numeric, numeric, numeric
) from public, anon, authenticated;
grant execute on function public.cache_barcode_food(
  text, text, text, text, numeric, numeric, numeric, numeric, numeric, numeric, numeric, numeric
) to service_role;
grant insert, update, select on public.foods to service_role;
