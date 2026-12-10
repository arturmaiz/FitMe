import { getExercise } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { ExerciseDemo } from '@modules/exercise-player';
import { t } from '@shared/i18n/t';

import { formatTarget } from '../../../../utils/formatTarget';
import { SetRow } from './components/SetRow';

import type { ActiveItem, ActiveSet } from '../../../../model/activeWorkout.schema';

const CUES_SHOWN = 3;

interface ExerciseStepProps {
  item: ActiveItem;
  onSetChange: (setIndex: number, patch: Partial<ActiveSet>) => void;
  onToggleSet: (setIndex: number) => void;
  onAddSet: () => void;
  onReportPain: () => void;
}

/** The current exercise: its demo, the target, key cues and the sets to log. */
export const ExerciseStep = ({
  item,
  onSetChange,
  onToggleSet,
  onAddSet,
  onReportPain,
}: ExerciseStepProps) => {
  const exercise = getExercise(item.exerciseId);
  const original = item.swappedFromId ? getExercise(item.swappedFromId) : undefined;
  const name = exercise?.name ?? item.exerciseId;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-content-muted text-xs font-medium tracking-wide uppercase">
          {t(`plan.section.${item.section}`)}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight">{name}</h2>
        <p className="text-content-secondary tabular-nums">{formatTarget(item)}</p>
        {original && (
          <p className="text-success flex items-center gap-1.5 text-sm">
            <Icon name="shield" size={16} />
            {t('guided.swappedFrom', { exercise: original.name })}
          </p>
        )}
        {item.hasPain && (
          <p className="text-warning flex items-center gap-1.5 text-sm">
            <Icon name="alert" size={16} />
            {t('guided.painNoted')}
          </p>
        )}
      </div>

      <ExerciseDemo
        animationKey={exercise?.animationKey ?? null}
        name={name}
        targetMuscles={exercise?.primaryMuscles ?? []}
      />

      {exercise && exercise.cues.length > 0 && (
        <ul className="text-content-secondary flex list-disc flex-col gap-1 pl-5 text-sm">
          {exercise.cues.slice(0, CUES_SHOWN).map((cue) => (
            <li key={cue}>{cue}</li>
          ))}
        </ul>
      )}

      <section aria-label={t('workout.sets')} className="flex flex-col gap-2">
        {item.sets.map((set, index) => (
          <SetRow
            // Sets are positional and never reordered.
            key={index}
            number={index + 1}
            set={set}
            measure={exercise?.measure ?? 'reps'}
            onChange={(patch) => {
              onSetChange(index, patch);
            }}
            onToggleDone={() => {
              onToggleSet(index);
            }}
          />
        ))}
      </section>

      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onAddSet}>
          <Icon name="plus" size={16} />
          {t('workout.addSet')}
        </Button>
        <Button variant="secondary" size="sm" onClick={onReportPain}>
          <Icon name="alert" size={16} />
          {t('guided.thisHurts')}
        </Button>
      </div>
    </div>
  );
};
