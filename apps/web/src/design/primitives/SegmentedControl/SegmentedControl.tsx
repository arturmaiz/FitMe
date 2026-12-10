import { motion } from 'motion/react';
import { RadioGroup } from 'radix-ui';
import { useId, type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';

export interface SegmentOption<TValue extends string> {
  value: TValue;
  label: string;
  icon?: ReactNode;
}

interface SegmentedControlProps<TValue extends string> {
  options: SegmentOption<TValue>[];
  value: TValue;
  onValueChange: (value: TValue) => void;
  ariaLabel: string;
  className?: string;
}

/** A single choice among a few options (theme, units, chart range), with a sliding pill. */
export const SegmentedControl = <TValue extends string>({
  options,
  value,
  onValueChange,
  ariaLabel,
  className,
}: SegmentedControlProps<TValue>) => {
  const pillId = useId();

  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => {
        const option = options.find((candidate) => candidate.value === next);
        if (option) onValueChange(option.value);
      }}
      aria-label={ariaLabel}
      orientation="horizontal"
      className={cn('inline-flex rounded-full bg-surface-2 p-1', className)}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="relative flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-caption font-medium text-content-muted transition-colors data-[state=checked]:text-content-primary"
        >
          {option.value === value && (
            <motion.span
              layoutId={pillId}
              transition={SPRING.snappy}
              className="absolute inset-0 rounded-full bg-surface-0 shadow-1"
            />
          )}
          <span className="relative flex items-center gap-1.5">
            {option.icon}
            {option.label}
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
};
