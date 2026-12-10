import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';

import { slide } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { ConfirmDialog } from '@design/primitives/ConfirmDialog';
import { Stepper } from '@design/primitives/Stepper';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import {
  addSet,
  completeSet,
  countDoneSets,
  extendRest,
  flagPain,
  goTo,
  skipRest,
  swapExercise,
  updateSet,
} from '../../utils/activeWorkout';
import { ExerciseStep } from './components/ExerciseStep';
import { FinishSheet } from './components/FinishSheet';
import { PainSwapSheet } from './components/PainSwapSheet';
import { RestTimer } from './components/RestTimer';

import type { ActiveWorkout, FinishDetails } from '../../model/activeWorkout.schema';

interface WorkoutRunnerProps {
  workout: ActiveWorkout;
  update: (change: (current: ActiveWorkout) => ActiveWorkout) => void;
  onFinish: (details: FinishDetails) => void;
  onDiscard: () => void;
}

type Overlay = 'pain' | 'finish' | 'discard' | null;

/** Guided mode: one exercise at a time, set logging, rest timer, pain swaps and the wrap-up. */
export const WorkoutRunner = ({ workout, update, onFinish, onDiscard }: WorkoutRunnerProps) => {
  const [overlay, setOverlay] = useState<Overlay>(null);
  // Slide forwards or backwards depending on which way the user moved.
  const [shown, setShown] = useState({ index: workout.current, direction: 1 });
  if (shown.index !== workout.current) {
    setShown({ index: workout.current, direction: workout.current > shown.index ? 1 : -1 });
  }
  const direction = shown.direction;

  const index = workout.current;
  const item = workout.items[index];
  const total = workout.items.length;
  const isLast = index === total - 1;
  const close = () => {
    setOverlay(null);
  };
  if (!item) return null;

  const nextSet = item.sets.findIndex((set) => !set.isDone);

  return (
    // While resting, leave room to scroll the nav buttons clear of the rest panel.
    <div className={cn('flex flex-col gap-6', workout.rest ? 'pb-48' : 'pb-8')}>
      <header className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold">{workout.title}</h1>
            <p className="text-content-secondary text-sm tabular-nums">
              {t('guided.exerciseOf', { n: index + 1, total })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setOverlay('discard');
            }}
          >
            {t('guided.discard')}
          </Button>
        </div>
        <Stepper
          count={total}
          current={index}
          label={t('guided.exerciseOf', { n: index + 1, total })}
        />
      </header>

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <m.div
          key={`${String(index)}-${item.exerciseId}`}
          custom={direction}
          variants={slide}
          initial="initial"
          animate="enter"
          exit="exit"
        >
          <ExerciseStep
            item={item}
            onSetChange={(setIndex, patch) => {
              update((current) => updateSet(current, index, setIndex, patch));
            }}
            onToggleSet={(setIndex) => {
              const set = item.sets[setIndex];
              if (set?.isDone) {
                update((current) => updateSet(current, index, setIndex, { isDone: false }));
                return;
              }
              haptic('tap');
              update((current) => completeSet(current, index, setIndex, Date.now()));
            }}
            onAddSet={() => {
              update((current) => addSet(current, index));
            }}
            onReportPain={() => {
              setOverlay('pain');
            }}
          />
        </m.div>
      </AnimatePresence>

      <nav aria-label={t('guided.navigation')} className="flex justify-between gap-3">
        <Button
          variant="secondary"
          disabled={index === 0}
          onClick={() => {
            update((current) => goTo(current, index - 1));
          }}
        >
          {t('guided.previous')}
        </Button>
        {isLast ? (
          <Button
            onClick={() => {
              setOverlay('finish');
            }}
          >
            {t('guided.finish.open')}
          </Button>
        ) : (
          <Button
            onClick={() => {
              update((current) => goTo(current, index + 1));
            }}
          >
            {t('guided.next')}
          </Button>
        )}
      </nav>

      <AnimatePresence>
        {workout.rest && (
          <RestTimer
            key={workout.rest.endsAt - workout.rest.seconds * 1000}
            endsAt={workout.rest.endsAt}
            seconds={workout.rest.seconds}
            nextLabel={t('guided.nextSet', { n: nextSet + 1, total: item.sets.length })}
            onExtend={(seconds) => {
              update((current) => extendRest(current, seconds));
            }}
            onDone={() => {
              update(skipRest);
            }}
          />
        )}
      </AnimatePresence>

      {overlay === 'pain' && (
        <PainSwapSheet
          exerciseId={item.exerciseId}
          onClose={close}
          onSwap={(substituteId) => {
            haptic('warning');
            update((current) => swapExercise(current, index, substituteId));
            close();
          }}
          onNoteOnly={() => {
            update((current) => flagPain(current, index));
            close();
          }}
          onSkip={() => {
            update((current) => goTo(flagPain(current, index), Math.min(index + 1, total - 1)));
            close();
          }}
        />
      )}
      {overlay === 'finish' && (
        <FinishSheet doneSets={countDoneSets(workout)} onClose={close} onFinish={onFinish} />
      )}
      <ConfirmDialog
        isOpen={overlay === 'discard'}
        title={t('guided.discardTitle')}
        description={t('guided.discardDescription')}
        confirmLabel={t('guided.discard')}
        cancelLabel={t('common.cancel')}
        tone="danger"
        onConfirm={onDiscard}
        onCancel={close}
      />
    </div>
  );
};
