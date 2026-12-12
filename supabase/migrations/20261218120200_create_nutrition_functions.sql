-- Nutrition triggers and RPCs (Phase 10). All SECURITY INVOKER and scoped to auth.uid(), so RLS
-- still applies. The per-100 g scaling mirrors scaleNutrients and recipePer100g in
-- packages/domain/src/nutrition/nutrients.ts.

-- Fills a food log's name and nutrient snapshot from its food, so clients never send nutrient
-- numbers. Moving an entry to another slot or day keeps the snapshot; changing the amount of an
-- entry whose custom food was deleted scales the snapshot instead.
create or replace function private.fill_food_log()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_food record;
  v_factor numeric := new.grams / 100.0;
begin
  if tg_op = 'UPDATE'
    and new.food_id is not distinct from old.food_id
    and new.user_food_id is not distinct from old.user_food_id
    and new.grams = old.grams then
    new.food_name := old.food_name;
    new.unit := old.unit;
    new.kcal := old.kcal;
    new.protein_g := old.protein_g;
    new.carbs_g := old.carbs_g;
    new.fat_g := old.fat_g;
    new.fiber_g := old.fiber_g;
    return new;
  end if;

  if new.food_id is not null then
    select f.name, f.unit, f.kcal, f.protein_g, f.carbs_g, f.fat_g, f.fiber_g into v_food
    from public.foods f where f.id = new.food_id;
  elsif new.user_food_id is not null then
    select u.name, u.unit, u.kcal, u.protein_g, u.carbs_g, u.fat_g, u.fiber_g into v_food
    from public.user_foods u where u.id = new.user_food_id and u.user_id = new.user_id;
  elsif tg_op = 'UPDATE' then
    -- The custom food is gone (its delete set user_food_id to null): keep or scale the snapshot.
    v_factor := new.grams / old.grams;
    new.food_name := old.food_name;
    new.unit := old.unit;
    new.kcal := round(old.kcal * v_factor, 1);
    new.protein_g := round(old.protein_g * v_factor, 1);
    new.carbs_g := round(old.carbs_g * v_factor, 1);
    new.fat_g := round(old.fat_g * v_factor, 1);
    new.fiber_g := round(old.fiber_g * v_factor, 1);
    return new;
  else
    -- A copy of an entry whose food no longer exists keeps the snapshot it carries.
    if new.food_name is null or new.kcal is null then
      raise exception 'A food log needs a food' using errcode = '22023';
    end if;
    return new;
  end if;

  if not found then
    raise exception 'Food not found' using errcode = 'P0002';
  end if;
  new.food_name := v_food.name;
  new.unit := v_food.unit;
  new.kcal := round(v_food.kcal * v_factor, 1);
  new.protein_g := round(v_food.protein_g * v_factor, 1);
  new.carbs_g := round(v_food.carbs_g * v_factor, 1);
  new.fat_g := round(v_food.fat_g * v_factor, 1);
  new.fiber_g := round(v_food.fiber_g * v_factor, 1);
  return new;
end;
$$;

revoke all on function private.fill_food_log() from public;

create trigger food_logs_fill_nutrients
  before insert or update on public.food_logs
  for each row execute function private.fill_food_log();

-- Computes a recipe's per-100 g nutrients from its ingredients and cooked weight. Ingredients are
-- catalog foods or the owner's own (non-recipe) foods.
create or replace function private.fill_recipe_nutrients()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_total record;
  v_weight numeric;
begin
  if not new.is_recipe then
    return new;
  end if;
  if jsonb_array_length(new.recipe -> 'items') not between 1 and 40 then
    raise exception 'A recipe has 1 to 40 ingredients' using errcode = '22023';
  end if;

  select
    count(*) as items,
    count(coalesce(f.id, u.id::text)) as found,
    coalesce(sum(i.grams), 0) as grams,
    bool_and(i.grams > 0 and i.grams <= 3000) as is_valid,
    sum(coalesce(f.kcal, u.kcal) * i.grams / 100) as kcal,
    sum(coalesce(f.protein_g, u.protein_g) * i.grams / 100) as protein_g,
    sum(coalesce(f.carbs_g, u.carbs_g) * i.grams / 100) as carbs_g,
    sum(coalesce(f.fat_g, u.fat_g) * i.grams / 100) as fat_g,
    case when bool_and(coalesce(f.fiber_g, u.fiber_g) is not null)
      then sum(coalesce(f.fiber_g, u.fiber_g) * i.grams / 100) end as fiber_g,
    case when bool_and(coalesce(f.sugar_g, u.sugar_g) is not null)
      then sum(coalesce(f.sugar_g, u.sugar_g) * i.grams / 100) end as sugar_g,
    case when bool_and(coalesce(f.sodium_mg, u.sodium_mg) is not null)
      then sum(coalesce(f.sodium_mg, u.sodium_mg) * i.grams / 100) end as sodium_mg
  into v_total
  from jsonb_to_recordset(new.recipe -> 'items') as i (food_id text, user_food_id uuid, grams numeric)
  left join public.foods f on f.id = i.food_id
  left join public.user_foods u
    on u.id = i.user_food_id and u.user_id = new.user_id and not u.is_recipe;

  if v_total.found <> v_total.items or not v_total.is_valid then
    raise exception 'A recipe ingredient was not found' using errcode = 'P0002';
  end if;
  v_weight := coalesce((new.recipe ->> 'cooked_weight_g')::numeric, v_total.grams);
  if v_weight <= 0 then
    raise exception 'The cooked weight must be positive' using errcode = '22023';
  end if;

  new.unit := 'g';
  new.kcal := round(v_total.kcal * 100 / v_weight, 1);
  new.protein_g := round(v_total.protein_g * 100 / v_weight, 1);
  new.carbs_g := round(v_total.carbs_g * 100 / v_weight, 1);
  new.fat_g := round(v_total.fat_g * 100 / v_weight, 1);
  new.fiber_g := round(v_total.fiber_g * 100 / v_weight, 1);
  new.sugar_g := round(v_total.sugar_g * 100 / v_weight, 1);
  new.sodium_mg := round(v_total.sodium_mg * 100 / v_weight, 1);
  return new;
end;
$$;

revoke all on function private.fill_recipe_nutrients() from public;

create trigger user_foods_fill_recipe_nutrients
  before insert or update on public.user_foods
  for each row execute function private.fill_recipe_nutrients();

-- Catalog foods and the user's own foods whose name (or brand) contains the query. Prefix
-- matches first, then the user's own foods, then shorter names.
create or replace function public.search_foods(p_query text, p_limit integer default 25)
returns table (
  kind text,
  id text,
  name text,
  brand text,
  unit text,
  kcal numeric,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  serving_g numeric,
  is_recipe boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select
      lower(btrim(p_query)) as text,
      '%' || replace(replace(replace(lower(btrim(p_query)), '\', '\\'), '%', '\%'), '_', '\_')
        || '%' as pattern
  ),
  hits as (
    select
      'user_food' as kind, u.id::text as id, u.name, u.brand, u.unit, u.kcal, u.protein_g,
      u.carbs_g, u.fat_g, u.serving_g, u.is_recipe, 0 as source_rank
    from public.user_foods u, q
    where u.user_id = (select auth.uid()) and (u.name ilike q.pattern or u.brand ilike q.pattern)
    union all
    select
      'food', f.id, f.name, f.brand, f.unit, f.kcal, f.protein_g, f.carbs_g, f.fat_g, f.serving_g,
      false, 1
    from public.foods f, q
    where f.name ilike q.pattern or f.brand ilike q.pattern
  )
  select
    h.kind, h.id, h.name, h.brand, h.unit, h.kcal, h.protein_g, h.carbs_g, h.fat_g, h.serving_g,
    h.is_recipe
  from hits h, q
  where char_length(q.text) between 1 and 80
  order by starts_with(lower(h.name), q.text) desc, h.source_rank, char_length(h.name), h.name
  limit least(greatest(p_limit, 1), 50);
$$;

-- Foods the user logged lately, most recent first, with the amount they used last time.
create or replace function public.recent_foods(p_limit integer default 20)
returns table (
  kind text,
  id text,
  name text,
  brand text,
  unit text,
  kcal numeric,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  serving_g numeric,
  is_recipe boolean,
  last_grams numeric,
  last_logged_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  with latest as (
    select distinct on (coalesce(l.food_id, l.user_food_id::text))
      l.food_id, l.user_food_id, l.grams, l.created_at
    from public.food_logs l
    where l.user_id = (select auth.uid())
      and num_nonnulls(l.food_id, l.user_food_id) = 1
      and l.created_at > now() - interval '90 days'
    order by coalesce(l.food_id, l.user_food_id::text), l.created_at desc
  )
  select
    case when f.id is not null then 'food' else 'user_food' end,
    coalesce(f.id, u.id::text),
    coalesce(f.name, u.name),
    coalesce(f.brand, u.brand),
    coalesce(f.unit, u.unit),
    coalesce(f.kcal, u.kcal),
    coalesce(f.protein_g, u.protein_g),
    coalesce(f.carbs_g, u.carbs_g),
    coalesce(f.fat_g, u.fat_g),
    coalesce(f.serving_g, u.serving_g),
    coalesce(u.is_recipe, false),
    latest.grams,
    latest.created_at
  from latest
  left join public.foods f on f.id = latest.food_id
  left join public.user_foods u on u.id = latest.user_food_id
  where f.id is not null or u.id is not null
  order by latest.created_at desc
  limit least(greatest(p_limit, 1), 50);
$$;

-- The user's favourite foods, newest first, in the same shape as search_foods.
create or replace function public.favorite_foods()
returns table (
  kind text,
  id text,
  name text,
  brand text,
  unit text,
  kcal numeric,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  serving_g numeric,
  is_recipe boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    case when f.id is not null then 'food' else 'user_food' end,
    coalesce(f.id, u.id::text),
    coalesce(f.name, u.name),
    coalesce(f.brand, u.brand),
    coalesce(f.unit, u.unit),
    coalesce(f.kcal, u.kcal),
    coalesce(f.protein_g, u.protein_g),
    coalesce(f.carbs_g, u.carbs_g),
    coalesce(f.fat_g, u.fat_g),
    coalesce(f.serving_g, u.serving_g),
    coalesce(u.is_recipe, false)
  from public.food_favorites fav
  left join public.foods f on f.id = fav.food_id
  left join public.user_foods u on u.id = fav.user_food_id
  where fav.user_id = (select auth.uid()) and (f.id is not null or u.id is not null)
  order by fav.created_at desc
  limit 100;
$$;

-- Copies one day's entries (or one meal's) to another day. Returns the new IDs so the client can
-- offer an undo.
create or replace function public.copy_food_logs(p_from date, p_to date, p_slot text default null)
returns setof uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.food_logs (
    user_id, logged_on, meal_slot, food_id, user_food_id, food_name, unit, grams, kcal,
    protein_g, carbs_g, fat_g, fiber_g
  )
  select
    l.user_id, p_to, l.meal_slot, l.food_id, l.user_food_id, l.food_name, l.unit, l.grams, l.kcal,
    l.protein_g, l.carbs_g, l.fat_g, l.fiber_g
  from public.food_logs l
  where l.user_id = (select auth.uid())
    and l.logged_on = p_from
    and (p_slot is null or l.meal_slot = p_slot)
    and p_from is distinct from p_to
  order by l.created_at
  limit 100
  returning id;
$$;

-- Daily intake, water, body weight and whether the user trained, for the last `p_days` days in
-- their timezone (today included). The weekly view and trends; premium (`nutrition_advanced`).
create or replace function public.nutrition_trends(p_days integer default 28)
returns table (
  day date,
  kcal numeric,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  entries integer,
  water_ml integer,
  weight_kg numeric,
  trained boolean
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_tz text := private.user_timezone(v_user);
  v_today date := (now() at time zone v_tz)::date;
  v_first date := v_today - (least(greatest(p_days, 1), 120) - 1);
begin
  perform private.require_premium();
  return query
    select
      d.day::date,
      coalesce(sum(l.kcal), 0),
      coalesce(sum(l.protein_g), 0),
      coalesce(sum(l.carbs_g), 0),
      coalesce(sum(l.fat_g), 0),
      count(l.id)::integer,
      coalesce((select w.ml from public.water_logs w
        where w.user_id = v_user and w.logged_on = d.day::date), 0),
      (select b.weight_kg from public.body_metrics b
        where b.user_id = v_user and b.measured_on = d.day::date),
      exists (
        select 1 from public.workout_logs wl
        where wl.user_id = v_user and (wl.performed_at at time zone v_tz)::date = d.day::date
      )
    from generate_series(v_first, v_today, interval '1 day') as d (day)
    left join public.food_logs l on l.user_id = v_user and l.logged_on = d.day::date
    group by d.day
    order by d.day;
end;
$$;

revoke all on function public.search_foods(text, integer) from public, anon;
revoke all on function public.recent_foods(integer) from public, anon;
revoke all on function public.favorite_foods() from public, anon;
revoke all on function public.copy_food_logs(date, date, text) from public, anon;
revoke all on function public.nutrition_trends(integer) from public, anon;
grant execute on function public.search_foods(text, integer) to authenticated;
grant execute on function public.recent_foods(integer) to authenticated;
grant execute on function public.favorite_foods() to authenticated;
grant execute on function public.copy_food_logs(date, date, text) to authenticated;
grant execute on function public.nutrition_trends(integer) to authenticated;
