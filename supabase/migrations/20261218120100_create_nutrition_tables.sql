-- Nutrition tracking (Phase 10). Opt-in: nothing is shown until nutrition_settings.is_enabled.
-- Every table is owner-only. Free users log food and get daily targets; the premium parts
-- (`nutrition_advanced` in packages/domain/src/entitlements/features.ts) are enforced here:
-- saved meals, recipes and training-day targets in the RLS write policies below, and trends in
-- nutrition_trends() (next migration).

-- One row per user: the switch, display choices and target overrides. Targets themselves are
-- computed from the profile and goal by packages/domain/src/nutrition/targets.ts.
create table public.nutrition_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  is_enabled boolean not null default false,
  hide_numbers boolean not null default false,
  direction text check (direction in ('lose', 'maintain', 'gain')),
  pace_kg_per_week numeric(3, 2) check (pace_kg_per_week between 0 and 1.5),
  kcal_override smallint check (kcal_override between 800 and 6000),
  protein_override_g smallint check (protein_override_g between 20 and 400),
  carbs_override_g smallint check (carbs_override_g between 0 and 900),
  fat_override_g smallint check (fat_override_g between 10 and 300),
  training_day_carbs boolean not null default false,
  water_goal_ml smallint check (water_goal_ml between 500 and 6000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger nutrition_settings_set_updated_at
  before update on public.nutrition_settings
  for each row execute function public.set_updated_at();

alter table public.nutrition_settings enable row level security;

revoke all on public.nutrition_settings from anon, authenticated;
grant select, insert, update on public.nutrition_settings to authenticated;

create policy "nutrition_settings: owner can read"
  on public.nutrition_settings for select to authenticated
  using ((select auth.uid()) = user_id);

-- Training-day targets are premium. Turning them off is always allowed.
create policy "nutrition_settings: owner can insert"
  on public.nutrition_settings for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (not training_day_carbs or (select public.current_tier()) = 'premium')
  );

create policy "nutrition_settings: owner can update"
  on public.nutrition_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (not training_day_carbs or (select public.current_tier()) = 'premium')
  );

-- Custom foods and recipes. A recipe keeps its ingredients; its per-100 g values are computed by
-- a trigger from them (private.fill_recipe_nutrients), never sent by the client.
create table public.user_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  brand text check (char_length(brand) <= 80),
  unit text not null default 'g' check (unit in ('g', 'ml')),
  kcal numeric(6, 1) not null check (kcal between 0 and 900),
  protein_g numeric(5, 1) not null default 0 check (protein_g between 0 and 100),
  carbs_g numeric(5, 1) not null default 0 check (carbs_g between 0 and 100),
  fat_g numeric(5, 1) not null default 0 check (fat_g between 0 and 100),
  fiber_g numeric(5, 1) check (fiber_g between 0 and 100),
  sugar_g numeric(5, 1) check (sugar_g between 0 and 100),
  sodium_mg numeric(7, 1) check (sodium_mg between 0 and 40000),
  serving_g numeric(6, 1) check (serving_g > 0 and serving_g <= 3000),
  is_recipe boolean not null default false,
  -- { items: [{ food_id, user_food_id, grams }], cooked_weight_g }
  recipe jsonb check (recipe is null or jsonb_typeof(recipe -> 'items') = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (is_recipe = (recipe is not null))
);

create index user_foods_user_id_idx on public.user_foods (user_id);
create index user_foods_name_trgm_idx on public.user_foods using gin (name extensions.gin_trgm_ops);

create trigger user_foods_set_updated_at
  before update on public.user_foods
  for each row execute function public.set_updated_at();

alter table public.user_foods enable row level security;

revoke all on public.user_foods from anon, authenticated;
grant select, insert, update, delete on public.user_foods to authenticated;

create policy "user_foods: owner can read"
  on public.user_foods for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_foods: owner can insert"
  on public.user_foods for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (not is_recipe or (select public.current_tier()) = 'premium')
  );

create policy "user_foods: owner can update"
  on public.user_foods for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (not is_recipe or (select public.current_tier()) = 'premium')
  );

create policy "user_foods: owner can delete"
  on public.user_foods for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Saved meals ("my usual breakfast"): a named list of foods and grams. Premium to create or edit;
-- a downgraded user can still read and delete theirs.
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  items jsonb not null check (
    jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 30
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index meals_user_id_idx on public.meals (user_id);

create trigger meals_set_updated_at
  before update on public.meals
  for each row execute function public.set_updated_at();

alter table public.meals enable row level security;

revoke all on public.meals from anon, authenticated;
grant select, insert, update, delete on public.meals to authenticated;

create policy "meals: owner can read"
  on public.meals for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "meals: premium owner can insert"
  on public.meals for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.current_tier()) = 'premium');

create policy "meals: premium owner can update"
  on public.meals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and (select public.current_tier()) = 'premium');

create policy "meals: owner can delete"
  on public.meals for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Logged food. IDs are generated on the client so an offline retry updates the same row. The
-- name and nutrients are a snapshot filled in by a trigger from the food, so history stays
-- correct when a custom food changes or is deleted.
create table public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logged_on date not null,
  meal_slot text not null check (meal_slot in ('breakfast', 'lunch', 'dinner', 'snacks')),
  food_id text references public.foods (id) on delete restrict,
  user_food_id uuid,
  food_name text not null check (char_length(food_name) between 1 and 160),
  unit text not null default 'g' check (unit in ('g', 'ml')),
  grams numeric(6, 1) not null check (grams > 0 and grams <= 3000),
  kcal numeric(7, 1) not null check (kcal >= 0),
  protein_g numeric(6, 1) not null check (protein_g >= 0),
  carbs_g numeric(6, 1) not null check (carbs_g >= 0),
  fat_g numeric(6, 1) not null check (fat_g >= 0),
  fiber_g numeric(6, 1) check (fiber_g >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(food_id, user_food_id) <= 1),
  foreign key (user_food_id, user_id)
    references public.user_foods (id, user_id) on delete set null (user_food_id)
);

create index food_logs_user_id_logged_on_idx on public.food_logs (user_id, logged_on desc);
create index food_logs_food_id_idx on public.food_logs (food_id);
create index food_logs_user_food_id_user_id_idx on public.food_logs (user_food_id, user_id);

create trigger food_logs_set_updated_at
  before update on public.food_logs
  for each row execute function public.set_updated_at();

alter table public.food_logs enable row level security;

revoke all on public.food_logs from anon, authenticated;
grant select, insert, update, delete on public.food_logs to authenticated;

create policy "food_logs: owner can read"
  on public.food_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "food_logs: owner can insert"
  on public.food_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "food_logs: owner can update"
  on public.food_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "food_logs: owner can delete"
  on public.food_logs for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Favourite foods, for one-tap logging.
create table public.food_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  food_id text references public.foods (id) on delete cascade,
  user_food_id uuid,
  created_at timestamptz not null default now(),
  check (num_nonnulls(food_id, user_food_id) = 1),
  unique nulls not distinct (user_id, food_id, user_food_id),
  foreign key (user_food_id, user_id)
    references public.user_foods (id, user_id) on delete cascade
);

create index food_favorites_food_id_idx on public.food_favorites (food_id);
create index food_favorites_user_food_id_user_id_idx
  on public.food_favorites (user_food_id, user_id);

alter table public.food_favorites enable row level security;

revoke all on public.food_favorites from anon, authenticated;
grant select, insert, delete on public.food_favorites to authenticated;

create policy "food_favorites: owner can read"
  on public.food_favorites for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "food_favorites: owner can insert"
  on public.food_favorites for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "food_favorites: owner can delete"
  on public.food_favorites for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Water: one running total per user per day.
create table public.water_logs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logged_on date not null,
  ml integer not null default 0 check (ml between 0 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, logged_on)
);

create trigger water_logs_set_updated_at
  before update on public.water_logs
  for each row execute function public.set_updated_at();

alter table public.water_logs enable row level security;

revoke all on public.water_logs from anon, authenticated;
grant select, insert, update, delete on public.water_logs to authenticated;

create policy "water_logs: owner can read"
  on public.water_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "water_logs: owner can insert"
  on public.water_logs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "water_logs: owner can update"
  on public.water_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "water_logs: owner can delete"
  on public.water_logs for delete to authenticated
  using ((select auth.uid()) = user_id);
