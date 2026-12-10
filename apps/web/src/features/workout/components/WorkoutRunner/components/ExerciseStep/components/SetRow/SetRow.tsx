import { m } from 'motion/react';
import { useId } from 'react';

import type { Measure } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { TextField } from '@design/primitives/TextField';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { ActiveSet } from '../../../../../../model/activeWorkout.schema';

interface SetRowProps {
  number: number;
  set: ActiveSet;
  measure: Measure;
  onChange: (patch: Partial<ActiveSet>) => void;
  onToggleDone: () => void;
}

const toNumber = (value: string): number | null => {
  if (value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

const toText = (value: number | null) => (value === null ? '' : String(value));

/** One set: what was done (reps and weight, or time), effort, and a big tick to complete it. */
export const SetRow = ({ number, set, measure, onChange, onToggleDone }: SetRowProps) => {
  const id = useId();
  const minutes = set.duration_seconds === null ? null : set.duration_seconds / 60;

  return (
    <div
      className={cn(
        'grid grid-cols-[auto_1fr_1fr_4.5rem_auto] items-end gap-2 rounded-xl p-2 transition-colors',
        set.isDone ? 'bg-success/10' : 'bg-surface-2',
      )}
    >
      <span className="text-content-muted flex min-h-11 w-6 items-center justify-center text-sm font-semibold tabular-nums">
        {number}
      </span>
      {measure === 'reps' && (
        <>
          <TextField
            id={`${id}-reps`}
            type="number"
            inputMode="numeric"
            min={0}
            label={t('workout.reps')}
            value={toText(set.reps)}
            onChange={(event) => {
              onChange({ reps: toNumber(event.target.value) });
            }}
          />
          <TextField
            id={`${id}-kg`}
            type="number"
            inputMode="decimal"
            step="0.5"
            min={0}
            label={t('workout.weightKg')}
            value={toText(set.weight_kg)}
            onChange={(event) => {
              onChange({ weight_kg: toNumber(event.target.value) });
            }}
          />
        </>
      )}
      {measure === 'time' && (
        <div className="col-span-2">
          <TextField
            id={`${id}-seconds`}
            type="number"
            inputMode="numeric"
            min={0}
            label={t('workout.seconds')}
            value={toText(set.duration_seconds)}
            onChange={(event) => {
              onChange({ duration_seconds: toNumber(event.target.value) });
            }}
          />
        </div>
      )}
      {measure === 'distance' && (
        <div className="col-span-2">
          <TextField
            id={`${id}-minutes`}
            type="number"
            inputMode="decimal"
            min={0}
            label={t('guided.minutesTaken')}
            value={toText(minutes)}
            onChange={(event) => {
              const value = toNumber(event.target.value);
              onChange({ duration_seconds: value === null ? null : Math.round(value * 60) });
            }}
          />
        </div>
      )}
      <TextField
        id={`${id}-rpe`}
        type="number"
        inputMode="numeric"
        min={1}
        max={10}
        label={t('workout.rpe')}
        value={toText(set.rpe)}
        onChange={(event) => {
          const value = toNumber(event.target.value);
          onChange({ rpe: value === null ? null : Math.min(10, Math.max(1, Math.round(value))) });
        }}
      />
      <m.button
        type="button"
        aria-pressed={set.isDone}
        aria-label={t(set.isDone ? 'guided.undoSet' : 'guided.completeSet', { n: number })}
        whileTap={{ scale: 0.9 }}
        animate={{ scale: set.isDone ? [1, 1.12, 1] : 1 }}
        transition={SPRING.snappy}
        onClick={onToggleDone}
        className={cn(
          'flex size-11 items-center justify-center rounded-full border-2 transition-colors',
          set.isDone
            ? 'border-success bg-success text-on-accent'
            : 'border-border text-content-muted hover:border-accent hover:text-accent',
        )}
      >
        <Icon name="check" size={20} />
      </m.button>
    </div>
  );
};
