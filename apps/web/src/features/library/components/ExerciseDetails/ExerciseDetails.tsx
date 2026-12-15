import { Link } from 'react-router';

import { getExercise, type Exercise } from '@hayde/domain';

import { Card } from '@design/primitives/Card';
import { t, tOption } from '@shared/i18n/t';

/** How to do it: cues, breathing, mistakes, muscles, equipment and easier/harder variants. */
export const ExerciseDetails = ({ exercise }: { exercise: Exercise }) => {
  const easier = exercise.regressionId ? getExercise(exercise.regressionId) : undefined;
  const harder = exercise.progressionId ? getExercise(exercise.progressionId) : undefined;
  const muscles = [...exercise.primaryMuscles, ...exercise.secondaryMuscles];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">{t('library.cues')}</h2>
        <ol className="flex flex-col gap-4 text-[.95rem] leading-relaxed">
          {exercise.cues.map((cue, index) => (
            <li key={cue} className="flex gap-3">
              <span
                aria-hidden
                className="bg-coach-bubble text-accent grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold"
              >
                {index + 1}
              </span>
              {cue}
            </li>
          ))}
        </ol>
        <h3 className="border-border mt-1 border-t pt-3 text-sm font-semibold">
          {t('library.breathing')}
        </h3>
        <p className="text-content-secondary text-sm">{exercise.breathing}</p>
      </Card>
      <Card className="flex flex-col gap-3">
        <h2 className="font-semibold">{t('library.mistakes')}</h2>
        <ul className="text-content-secondary flex list-disc flex-col gap-1.5 pl-5 text-sm">
          {exercise.commonMistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
      </Card>
      <Card className="flex flex-col gap-2 text-sm">
        <h2 className="font-semibold">{t('library.about')}</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-content-muted">{t('library.muscles')}</dt>
          <dd>{muscles.map((muscle) => tOption('muscle', muscle)).join(', ')}</dd>
          <dt className="text-content-muted">{t('library.equipment')}</dt>
          <dd>
            {exercise.equipment.length === 0
              ? t('library.bodyweight')
              : exercise.equipment.map((item) => tOption('equipment', item)).join(', ')}
          </dd>
          <dt className="text-content-muted">{t('library.level')}</dt>
          <dd>{tOption('experience_level', exercise.difficulty)}</dd>
        </dl>
      </Card>
      {(easier ?? harder) && (
        <Card className="flex flex-col gap-2 text-sm">
          <h2 className="font-semibold">{t('library.variants')}</h2>
          {easier && (
            <p>
              <span className="text-content-muted">{t('library.easier')} </span>
              <Link
                to={`/library/${easier.id}`}
                className="text-accent font-medium hover:underline"
              >
                {easier.name}
              </Link>
            </p>
          )}
          {harder && (
            <p>
              <span className="text-content-muted">{t('library.harder')} </span>
              <Link
                to={`/library/${harder.id}`}
                className="text-accent font-medium hover:underline"
              >
                {harder.name}
              </Link>
            </p>
          )}
        </Card>
      )}
    </div>
  );
};
