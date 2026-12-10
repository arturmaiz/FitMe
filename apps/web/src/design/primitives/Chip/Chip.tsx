import { AnimatePresence, type HTMLMotionProps, m } from 'motion/react';
import { type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { Icon } from '../../icons/Icon';
import { pop, SPRING } from '../../motion';

interface ChipProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'onToggle'> {
  isSelected: boolean;
  onToggle: (isSelected: boolean) => void;
  /** Optional accent colour (any CSS colour or token variable) for the selected state. */
  tone?: string;
  children: ReactNode;
}

/** A selectable pill. Selecting pops a check in and gives the chip a quick spring "pop". */
export const Chip = ({ isSelected, onToggle, tone, className, children, ...props }: ChipProps) => (
  <m.button
    type="button"
    aria-pressed={isSelected}
    whileTap={{ scale: 0.94 }}
    animate={{ scale: isSelected ? [1, 1.06, 1] : 1 }}
    transition={SPRING.snappy}
    onClick={() => {
      onToggle(!isSelected);
    }}
    style={tone ? { ['--chip-tone' as string]: tone } : {}}
    className={cn(
      'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
      isSelected
        ? 'border-(--chip-tone,var(--color-accent)) bg-[oklch(from_var(--chip-tone,var(--color-accent))_l_c_h/0.14)] text-content-primary'
        : 'border-border text-content-secondary hover:border-border-strong hover:text-content-primary',
      className,
    )}
    {...props}
  >
    <AnimatePresence initial={false}>
      {isSelected && (
        <m.span
          key="check"
          variants={pop}
          initial="initial"
          animate="enter"
          exit="exit"
          className="text-(--chip-tone,var(--color-accent))"
        >
          <Icon name="check" size={16} />
        </m.span>
      )}
    </AnimatePresence>
    {children}
  </m.button>
);
