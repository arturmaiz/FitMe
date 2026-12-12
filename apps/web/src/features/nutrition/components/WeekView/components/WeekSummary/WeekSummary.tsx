import type { IntakeSummary } from '@hayde/domain';

import { NumberTicker } from '@design/primitives/NumberTicker';
import { t } from '@shared/i18n/t';

import { formatKcal } from '../../../../utils/formatNutrition';

interface WeekSummaryProps {
  summary: IntakeSummary;
  days: number;
  /** Body-weight entries in the range, oldest first. */
  weights: number[];
  isNumbersHidden: boolean;
}

const formatChange = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}`;

/** Averages and adherence for the range, as a short ruled list of facts. No verdicts. */
export const WeekSummary = ({ summary, days, weights, isNumbersHidden }: WeekSummaryProps) => {
  const first = weights.at(0);
  const last = weights.at(-1);
  const change =
    first !== undefined && last !== undefined && weights.length > 1 ? last - first : null;
  const rows = [
    !isNumbersHidden && {
      label: t('nutrition.avgKcal'),
      value: (
        <>
          <NumberTicker value={summary.average.kcal} format={formatKcal} />
          <span className="text-content-muted ml-1 text-base font-normal">
            {t('nutrition.kcalShort')}
          </span>
        </>
      ),
    },
    {
      label: t('nutrition.avgProtein'),
      value: <>{t('nutrition.grams', { n: summary.average.protein_g })}</>,
    },
    {
      label: t('nutrition.loggedDays'),
      value: <>{t('nutrition.ofDays', { n: summary.loggedDays, total: days })}</>,
    },
    !isNumbersHidden && {
      label: t('nutrition.onTarget'),
      value: <>{t('nutrition.ofDays', { n: summary.onTargetDays, total: summary.loggedDays })}</>,
    },
    {
      label: t('nutrition.proteinDays'),
      value: <>{t('nutrition.ofDays', { n: summary.proteinDays, total: summary.loggedDays })}</>,
    },
    change !== null && {
      label: t('nutrition.weightChange'),
      value: <>{t('nutrition.kg', { n: formatChange(change) })}</>,
    },
  ].filter((row) => row !== false);

  return (
    <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label} className="border-border flex flex-col gap-0.5 border-t py-3">
          <dt className="text-content-secondary text-sm">{row.label}</dt>
          <dd className="type-figure text-2xl">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
};
