import { Link } from 'react-router';

import { getExercise, isItemChange, type ItemChange } from '@hayde/domain';

import { Icon, type IconName } from '@design/icons/Icon';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t } from '@shared/i18n/t';

import { formatPrescription } from '../../utils/formatItem';

import type { PlanItem } from '../../model/plan.types';

const CHANGE_ICON: Readonly<Record<ItemChange, IconName>> = {
  progressed: 'sparkle',
  added_load: 'dumbbell',
  eased: 'shield',
  deload: 'moon',
};

/** One exercise of a session: name (opens the library), dose, and why it was swapped in. */
export const PlanItemRow = ({ item }: { item: PlanItem }) => {
  const exercise = getExercise(item.exercise_id);
  const original = item.swapped_from_id ? getExercise(item.swapped_from_id) : undefined;
  const change = isItemChange(item.change) ? item.change : null;

  return (
    <div className="flex flex-col gap-0.5 py-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <Link
          to={`/library/${item.exercise_id}`}
          className="font-medium underline-offset-2 hover:underline"
        >
          {exercise?.name ?? item.exercise_id}
        </Link>
        <span className="text-content-secondary text-sm tabular-nums">
          {formatPrescription(item)}
        </span>
      </div>
      {original && item.protects.length > 0 && (
        <p className="text-success flex items-center gap-1.5 text-xs">
          <Icon name="shield" size={14} />
          {t('plan.swap', { exercise: original.name, regions: formatRegions(item.protects) })}
        </p>
      )}
      {change && (
        <p className="text-content-secondary flex items-center gap-1.5 text-xs">
          <Icon name={CHANGE_ICON[change]} size={14} className="text-accent" />
          {t(`plan.change.${change}`)}
        </p>
      )}
      {item.notes && <p className="text-content-muted text-xs">{item.notes}</p>}
    </div>
  );
};
