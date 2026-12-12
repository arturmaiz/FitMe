import type { NutritionTargets } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

import { formatKcal } from '../../../../utils/formatNutrition';

interface TargetsExplainerProps {
  targets: NutritionTargets;
}

/** How the targets were worked out, and every guardrail that changed them, in plain words. */
export const TargetsExplainer = ({ targets }: TargetsExplainerProps) => (
  <div className="bg-surface-1 border-border flex flex-col gap-2 rounded-2xl border p-4 text-sm">
    <p>
      {t('nutrition.explain.base', {
        expenditure: formatKcal(targets.expenditureKcal),
        kcal: formatKcal(targets.kcal),
      })}
    </p>
    <p className="text-content-secondary">
      {t(`nutrition.explain.${targets.direction}`, {
        pace: Math.abs(targets.paceKgPerWeek).toFixed(2),
      })}
    </p>
    <p className="text-content-secondary">
      {t('nutrition.explain.floor', { floor: formatKcal(targets.floorKcal) })}
    </p>
    {targets.adjustments.map((adjustment) => (
      <p key={adjustment} className="text-content-secondary flex gap-2">
        <Icon name="info" size={16} className="text-accent mt-0.5" />
        {t(`nutrition.adjustment.${adjustment}`)}
      </p>
    ))}
  </div>
);
