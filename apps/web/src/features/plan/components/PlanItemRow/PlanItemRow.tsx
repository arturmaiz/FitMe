import { Link } from 'react-router';

import { getExercise } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t } from '@shared/i18n/t';

import { formatPrescription } from '../../utils/formatItem';

import type { PlanItem } from '../../model/plan.types';

/** One exercise of a session: name (opens the library), dose, and why it was swapped in. */
export const PlanItemRow = ({ item }: { item: PlanItem }) => {
  const exercise = getExercise(item.exercise_id);
  const original = item.swapped_from_id ? getExercise(item.swapped_from_id) : undefined;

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
      {item.notes && <p className="text-content-muted text-xs">{item.notes}</p>}
    </div>
  );
};
