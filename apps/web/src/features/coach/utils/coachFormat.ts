import { getExercise } from '@hayde/domain';

import { t } from '@shared/i18n/t';

import type { ItemSnapshot } from '../model/coach.types';

/** A calendar-day key in local time, for grouping messages by day. */
export const dayKey = (date: Date): string =>
  `${String(date.getFullYear())}-${String(date.getMonth())}-${String(date.getDate())}`;

const amount = (item: ItemSnapshot): string => {
  if (item.duration_seconds !== null) return t('format.seconds', { n: item.duration_seconds });
  if (item.distance_m !== null) return t('format.km', { n: item.distance_m / 1000 });
  return String(item.reps ?? '');
};

export const exerciseName = (id: string): string => getExercise(id)?.name ?? id;

/** "3 × 10, RPE 7" for a before/after line. */
export const formatSnapshot = (item: ItemSnapshot): string =>
  [
    item.sets > 1 ? t('format.sets', { sets: item.sets, amount: amount(item) }) : amount(item),
    t('plan.rpe', { n: item.rpe_target }),
  ].join(', ');
