import { AnimatePresence, motion } from 'motion/react';

import { t } from '@shared/i18n/t';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';
import { listContainer, rise } from '../../motion/variants';
import { StageRow, type StageStatus } from './StageRow';

export interface GenerationStage {
  id: string;
  /** Short checklist label, e.g. "Checking your injuries". */
  label: string;
  /** Longer narrative line shown while this stage runs. */
  narrative: string;
}

interface PlanGenerationLoaderProps {
  stages: GenerationStage[];
  /** The stage the job reports right now (from Realtime). `null` before the job starts. */
  currentStageId: string | null;
  isComplete?: boolean;
}

/**
 * Multi-stage narrative loader driven by real job stages. The reveal (cards flying into the week)
 * belongs to the plan feature and starts when `isComplete` turns true.
 */
export const PlanGenerationLoader = ({
  stages,
  currentStageId,
  isComplete = false,
}: PlanGenerationLoaderProps) => {
  const currentIndex = isComplete
    ? stages.length
    : stages.findIndex((stage) => stage.id === currentStageId);
  const current = stages[currentIndex];
  const progress =
    stages.length === 0 ? 0 : Math.max(0, currentIndex + (isComplete ? 0 : 0.5)) / stages.length;
  const statusOf = (index: number): StageStatus =>
    index < currentIndex ? 'done' : index === currentIndex ? 'active' : 'pending';

  return (
    <section aria-busy={!isComplete} className="flex w-full max-w-md flex-col gap-6">
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress }}
          transition={{ duration: DURATION.slow, ease: EASING.emphasized }}
        />
      </div>
      <div aria-live="polite" className="min-h-16">
        <AnimatePresence mode="wait">
          <motion.p
            key={isComplete ? 'complete' : (current?.id ?? 'start')}
            variants={rise}
            initial="initial"
            animate="animate"
            exit="exit"
            className="text-title-sm text-content-primary"
          >
            {isComplete
              ? t('planLoader.complete')
              : (current?.narrative ?? t('planLoader.starting'))}
          </motion.p>
        </AnimatePresence>
      </div>
      <motion.ol
        variants={listContainer}
        initial="initial"
        animate="animate"
        className="flex flex-col gap-1"
      >
        {stages.map((stage, index) => (
          <StageRow key={stage.id} label={stage.label} status={statusOf(index)} />
        ))}
      </motion.ol>
    </section>
  );
};
