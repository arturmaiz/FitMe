import { Link, useParams } from 'react-router';

import { evaluateExercise, getExercise } from '@hayde/domain';

import { EmptyState } from '@design/feedback/EmptyState';
import { Icon } from '@design/icons/Icon';
import { PageHeader } from '@design/primitives/PageHeader';
import { ExerciseDemo } from '@modules/exercise-player';
import { t, tOption } from '@shared/i18n/t';

import { ExerciseDetails } from '../../components/ExerciseDetails';
import { SafetyNotice } from '../../components/SafetyNotice';
import { useSafetyContext } from '../../hooks/useSafetyContext';

export const ExercisePage = () => {
  const { exerciseId = '' } = useParams();
  const exercise = getExercise(exerciseId);
  const { safety, equipment, isPending } = useSafetyContext();

  const backLink = (
    <Link
      to="/library"
      className="text-content-secondary hover:text-content-primary mb-4 inline-flex min-h-11 items-center gap-1 text-sm"
    >
      <Icon name="chevronLeft" size={16} />
      {t('library.back')}
    </Link>
  );

  if (!exercise) {
    return (
      <>
        {backLink}
        <EmptyState title={t('library.notFound')} description={t('library.notFoundHint')} />
      </>
    );
  }

  const verdict = evaluateExercise(exercise, safety);
  const subtitle = [
    tOption('activity', exercise.activity),
    tOption('experience_level', exercise.difficulty),
    exercise.isPremium ? t('library.premium') : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {backLink}
      <PageHeader title={exercise.name} description={subtitle} />
      <div className="flex flex-col gap-6">
        {!isPending && (
          <SafetyNotice
            exercise={exercise}
            verdict={verdict}
            safety={safety}
            equipment={equipment}
          />
        )}
        <ExerciseDemo
          animationKey={exercise.animationKey}
          name={exercise.name}
          targetMuscles={exercise.primaryMuscles}
        />
        <ExerciseDetails exercise={exercise} />
      </div>
    </>
  );
};
