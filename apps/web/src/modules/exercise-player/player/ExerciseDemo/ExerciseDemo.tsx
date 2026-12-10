import { lazy, Suspense } from 'react';

import type { Muscle } from '@hayde/domain';

import { MannequinLoader } from '@design/loaders/MannequinLoader';
import { t } from '@shared/i18n/t';

import { getAnimation } from '../../animations/registry';
import { StaticPoseCard } from '../StaticPoseCard';

// three.js and the renderer load only when a demo is actually shown.
const ExercisePlayer = lazy(async () => ({
  default: (await import('../ExercisePlayer')).ExercisePlayer,
}));

interface ExerciseDemoProps {
  animationKey: string | null;
  name: string;
  targetMuscles: readonly Muscle[];
}

/** The 3D demo for an exercise, or a static card if it has no animation yet. */
export const ExerciseDemo = ({ animationKey, name, targetMuscles }: ExerciseDemoProps) => {
  const animation = getAnimation(animationKey);
  if (!animation) return <StaticPoseCard name={name} />;
  return (
    <Suspense
      fallback={
        <div className="bg-surface-1 border-border flex aspect-[4/3] items-center justify-center rounded-2xl border sm:aspect-[16/10]">
          <MannequinLoader label={t('player.loading')} />
        </div>
      }
    >
      <ExercisePlayer
        key={animationKey}
        animation={animation}
        name={name}
        targetMuscles={targetMuscles}
      />
    </Suspense>
  );
};
