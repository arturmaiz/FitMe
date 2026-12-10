import { t } from '@shared/i18n/t';

import type { ActiveItem } from '../model/activeWorkout.schema';

const formatSeconds = (seconds: number): string =>
  seconds >= 120 && seconds % 60 === 0
    ? t('format.minutes', { n: seconds / 60 })
    : t('format.seconds', { n: seconds });

/** What one set asks for: "10 reps", "45 s" or "5 km". */
const formatAmount = (target: ActiveItem['target']): string => {
  if (target.duration_seconds !== null) return formatSeconds(target.duration_seconds);
  if (target.distance_m !== null) return t('format.km', { n: target.distance_m / 1000 });
  return t('guided.reps', { n: target.reps ?? 0 });
};

/** "3 × 10 reps · RPE 7", leaving out what does not apply. */
export const formatTarget = (item: ActiveItem): string =>
  [
    item.sets.length > 1
      ? t('format.sets', { sets: item.sets.length, amount: formatAmount(item.target) })
      : formatAmount(item.target),
    item.section === 'main' ? t('plan.rpe', { n: item.target.rpe_target }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

/** "12:05" for a whole number of seconds. */
export const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  return `${String(minutes)}:${String(safe % 60).padStart(2, '0')}`;
};
