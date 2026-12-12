import { EXTRA_FOODS } from './extras.ts';
import { PLANT_FOODS } from './plants.ts';
import { STAPLE_FOODS } from './staples.ts';

import type { Food } from './defineFood.ts';

export type { Food } from './defineFood.ts';

/**
 * The generic food catalog. Like the exercise catalog it is the single source of truth:
 * `npm run db:foods` writes it to a new upsert migration. IDs are never renamed or deleted.
 */
export const FOODS: readonly Food[] = [...PLANT_FOODS, ...STAPLE_FOODS, ...EXTRA_FOODS];

const BY_ID = new Map(FOODS.map((item) => [item.id, item]));

export const getFood = (id: string): Food | undefined => BY_ID.get(id);
