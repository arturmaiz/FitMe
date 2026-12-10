import { motion, type MotionStyle } from 'motion/react';

import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { SPRING } from '../../motion/springs';
import { cssVar, type Activity } from '../../tokens/colors';

import type { ReactNode } from 'react';

interface ChipProps {
  children: ReactNode;
  isSelected: boolean;
  onSelectedChange: (isSelected: boolean) => void;
  /** Tints the selected state with the activity's hue instead of the accent. */
  activity?: Activity;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** A toggleable filter or choice. Pops on select. */
export const Chip = ({
  children,
  isSelected,
  onSelectedChange,
  activity,
  icon,
  disabled = false,
  className,
}: ChipProps) => {
  const tint = activity ? cssVar(`activity-${activity}`) : cssVar('accent');

  return (
    <motion.button
      type="button"
      aria-pressed={isSelected}
      disabled={disabled}
      onClick={() => {
        haptic('tap');
        onSelectedChange(!isSelected);
      }}
      animate={isSelected ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      whileTap={{ scale: 0.95 }}
      transition={SPRING.bouncy}
      style={{ '--chip-tint': tint } as MotionStyle}
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-caption font-medium transition-colors disabled:opacity-50',
        isSelected
          ? 'border-(--chip-tint) bg-[color-mix(in_oklch,var(--chip-tint)_20%,transparent)] text-content-primary'
          : 'border-border bg-surface-1 text-content-secondary hover:bg-surface-2',
        className,
      )}
    >
      {icon}
      {children}
    </motion.button>
  );
};
