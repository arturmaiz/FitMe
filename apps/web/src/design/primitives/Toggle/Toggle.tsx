import { motion } from 'motion/react';
import { Switch } from 'radix-ui';
import { useId } from 'react';

import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { SPRING } from '../../motion/springs';

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** On/off switch with a spring knob. The whole row is the label, so it is easy to hit. */
export const Toggle = ({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: ToggleProps) => {
  const id = useId();
  const descriptionId = `${id}-description`;

  return (
    <div className={cn('flex min-h-11 items-center justify-between gap-4', className)}>
      <label htmlFor={id} className="flex flex-col">
        <span className="text-body text-content-primary">{label}</span>
        {description !== undefined && (
          <span id={descriptionId} className="text-caption text-content-muted">
            {description}
          </span>
        )}
      </label>
      <Switch.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => {
          haptic('tap');
          onCheckedChange(next);
        }}
        aria-describedby={description === undefined ? undefined : descriptionId}
        className="relative h-8 w-13 shrink-0 rounded-full bg-surface-3 p-1 transition-colors data-[state=checked]:bg-accent disabled:opacity-50"
      >
        <Switch.Thumb asChild>
          <motion.span
            className="block size-6 rounded-full bg-content-primary shadow-2 data-[state=checked]:bg-on-accent"
            animate={{ x: checked ? 20 : 0 }}
            transition={SPRING.snappy}
          />
        </Switch.Thumb>
      </Switch.Root>
    </div>
  );
};
