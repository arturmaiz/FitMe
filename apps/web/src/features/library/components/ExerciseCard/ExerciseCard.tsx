import { Link } from 'react-router';

import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { activityColor } from '@design/tokens';
import { exerciseVideos } from '@modules/exercise-player';
import { t, tOption } from '@shared/i18n/t';

import { SafetyBadge } from '../SafetyBadge';

import type { LibraryEntry } from '../../model/library.types';

/** A catalog exercise in the library grid; opens its detail page. */
export const ExerciseCard = ({ entry: { exercise, verdict } }: { entry: LibraryEntry }) => (
  <Link
    to={`/library/${exercise.id}`}
    className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-(--color-accent)"
  >
    <Card isInteractive className="flex h-full flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">{exercise.name}</h2>
        {exercise.isPremium && (
          <Icon name="lock" size={16} label={t('library.premium')} className="text-content-muted" />
        )}
      </div>
      <p className="text-content-secondary flex items-center gap-1.5 text-sm">
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ backgroundColor: activityColor(exercise.activity) }}
        />
        {tOption('activity', exercise.activity)}
        <span aria-hidden>·</span>
        {tOption('experience_level', exercise.difficulty)}
      </p>
      <p className="text-content-muted text-xs">
        {exercise.primaryMuscles.map((muscle) => tOption('muscle', muscle)).join(', ')}
      </p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
        <SafetyBadge status={verdict.status} />
        {exerciseVideos.has(exercise.id) && (
          <span className="bg-accent/10 text-accent inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs">
            <Icon name="play" size={12} />
            {t('library.video')}
          </span>
        )}
      </div>
    </Card>
  </Link>
);
