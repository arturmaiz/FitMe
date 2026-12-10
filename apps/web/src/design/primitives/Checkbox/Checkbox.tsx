import { motion } from 'motion/react';
import { Checkbox as RadixCheckbox } from 'radix-ui';
import { useId } from 'react';

import { cn } from '@shared/utils/cn';

import { DURATION } from '../../motion/durations';
import { SPRING } from '../../motion/springs';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Checkbox whose tick draws itself in. */
export const Checkbox = ({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: CheckboxProps) => {
  const id = useId();

  return (
    <div className={cn('flex min-h-11 items-center gap-3', className)}>
      <RadixCheckbox.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => {
          onCheckedChange(next === true);
        }}
        asChild
      >
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          transition={SPRING.snappy}
          className="grid size-6 shrink-0 place-items-center rounded-sm border-2 border-border transition-colors data-[state=checked]:border-accent data-[state=checked]:bg-accent disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="size-4 text-on-accent" aria-hidden>
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
              transition={{ duration: DURATION.base }}
            />
          </svg>
        </motion.button>
      </RadixCheckbox.Root>
      <label htmlFor={id} className="text-body text-content-primary">
        {label}
      </label>
    </div>
  );
};
