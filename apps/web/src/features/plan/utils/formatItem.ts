import { t, tOption } from '@shared/i18n/t';

import type { PlanItem } from '../model/plan.types';

/** Seconds below two minutes ("45 s"); whole minutes from there ("25 min"). */
const formatSeconds = (seconds: number): string =>
  seconds >= 120 && seconds % 60 === 0
    ? t('format.minutes', { n: seconds / 60 })
    : t('format.seconds', { n: seconds });

/** The amount of one set: reps, a duration or a distance. */
const formatAmount = (item: PlanItem): string => {
  if (item.duration_seconds !== null) return formatSeconds(item.duration_seconds);
  if (item.distance_m !== null) return t('format.km', { n: item.distance_m / 1000 });
  return String(item.reps ?? '');
};

/** "3 × 10 · rest 90 s · RPE 7", leaving out what does not apply. */
export const formatPrescription = (item: PlanItem): string =>
  [
    item.sets > 1
      ? t('format.sets', { sets: item.sets, amount: formatAmount(item) })
      : formatAmount(item),
    item.sets > 1 && item.rest_seconds > 0 ? t('plan.restSeconds', { n: item.rest_seconds }) : null,
    item.section === 'main' ? t('plan.rpe', { n: item.rpe_target }) : null,
  ]
    .filter(Boolean)
    .join(' · ');

/** "knee and shoulder" from stored region values. */
export const formatRegions = (regions: readonly string[]): string =>
  regions.map((region) => tOption('body_region', region).toLowerCase()).join(t('plan.and'));
