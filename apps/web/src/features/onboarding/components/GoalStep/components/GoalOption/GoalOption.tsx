import { AnimatePresence, m } from 'motion/react';

import { Icon, type IconName } from '@design/icons/Icon';
import { pop } from '@design/motion';
import { cn } from '@shared/utils/cn';

interface GoalOptionProps {
  name: string;
  value: string;
  label: string;
  hint: string;
  icon: IconName;
  isSelected: boolean;
  onSelect: (value: string) => void;
}

/** A large single-choice card. A real radio input underneath keeps keyboard and screen readers. */
export const GoalOption = ({
  name,
  value,
  label,
  hint,
  icon,
  isSelected,
  onSelect,
}: GoalOptionProps) => (
  <label
    className={cn(
      'has-focus-visible:ring-accent flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-colors has-focus-visible:ring-2',
      isSelected
        ? 'border-accent bg-accent/10'
        : 'border-border bg-surface-1 hover:border-border-strong',
    )}
  >
    <input
      type="radio"
      name={name}
      value={value}
      checked={isSelected}
      onChange={() => {
        onSelect(value);
      }}
      className="sr-only"
    />
    <span className="bg-surface-2 text-accent grid size-11 shrink-0 place-items-center rounded-xl">
      <Icon name={icon} size={22} />
    </span>
    <span className="flex flex-col gap-0.5">
      <span className="font-medium">{label}</span>
      <span className="text-content-secondary text-sm">{hint}</span>
    </span>
    <AnimatePresence initial={false}>
      {isSelected && (
        <m.span
          key="check"
          variants={pop}
          initial="initial"
          animate="enter"
          exit="exit"
          className="text-accent ml-auto"
        >
          <Icon name="check" />
        </m.span>
      )}
    </AnimatePresence>
  </label>
);
