import { AnimatePresence, m } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { Spinner } from '../../feedback/Spinner';
import { Icon } from '../../icons/Icon';
import { DURATION, EASING, fadeUp, pop } from '../../motion';

export interface GenerationStage {
  id: string;
  label: string;
}

interface PlanGenerationLoaderProps {
  title: string;
  stages: readonly GenerationStage[];
  /** The stage the backend job reports now; earlier stages show as done. */
  currentStageId: string;
}

/**
 * The plan-generation narrative. It is driven by the real job stages (Realtime updates from the
 * `generate-plan` function), never by a fake timer: each stage ticks off as the backend reaches it.
 */
export const PlanGenerationLoader = ({
  title,
  stages,
  currentStageId,
}: PlanGenerationLoaderProps) => {
  const currentIndex = Math.max(
    0,
    stages.findIndex((stage) => stage.id === currentStageId),
  );
  const progress = (currentIndex + 0.5) / stages.length;

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <div className="bg-surface-3 h-1.5 overflow-hidden rounded-full">
          <m.div
            className="bg-accent h-full origin-left rounded-full"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress }}
            transition={{ duration: DURATION.slow, ease: EASING.standard }}
          />
        </div>
      </div>
      <ol aria-live="polite" className="flex flex-col gap-3">
        {stages.map((stage, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <m.li
              key={stage.id}
              variants={fadeUp}
              initial="initial"
              animate={index <= currentIndex ? 'enter' : 'initial'}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex items-center gap-3 text-sm',
                isCurrent ? 'text-content-primary font-medium' : 'text-content-secondary',
              )}
            >
              <span className="flex size-6 items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {isDone ? (
                    <m.span
                      key="done"
                      variants={pop}
                      initial="initial"
                      animate="enter"
                      className="text-success"
                    >
                      <Icon name="check" size={18} />
                    </m.span>
                  ) : (
                    <m.span
                      key="busy"
                      variants={pop}
                      initial="initial"
                      animate="enter"
                      exit="exit"
                      className="text-accent"
                    >
                      <Spinner size="sm" />
                    </m.span>
                  )}
                </AnimatePresence>
              </span>
              {stage.label}
            </m.li>
          );
        })}
      </ol>
    </div>
  );
};
