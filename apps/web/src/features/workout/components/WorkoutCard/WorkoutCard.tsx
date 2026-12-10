import { Link } from 'react-router';

import { Card } from '@design/primitives/Card';
import { t, tOption } from '@shared/i18n/t';
import { formatDateTime } from '@shared/utils/format/date';

import type { WorkoutLog } from '../../api/workout.api';

interface WorkoutCardProps {
  workout: WorkoutLog;
}

export const WorkoutCard = ({ workout }: WorkoutCardProps) => {
  const details = [
    tOption('activity', workout.activity),
    workout.duration_minutes !== null && t('workout.minutes', { n: workout.duration_minutes }),
    workout.distance_km !== null && t('workout.km', { n: workout.distance_km }),
    workout.rpe !== null && t('workout.rpeValue', { n: workout.rpe }),
  ].filter(Boolean);

  return (
    <Link
      to={`/workouts/${workout.id}`}
      className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
    >
      <Card className="flex flex-col gap-1 transition-colors hover:bg-[var(--color-surface-2)]">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">{workout.title}</h2>
          {workout.pain_flag && (
            <span className="rounded-full bg-[var(--color-danger)] px-2 py-0.5 text-xs text-white">
              {t('workout.painBadge')}
            </span>
          )}
        </div>
        <p className="text-sm text-[var(--color-content-secondary)]">
          {formatDateTime(workout.performed_at)}
        </p>
        <p className="text-sm">{details.join(' · ')}</p>
      </Card>
    </Link>
  );
};
