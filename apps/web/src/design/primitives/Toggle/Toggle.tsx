import { m } from 'motion/react';
import { Switch } from 'radix-ui';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion';

interface ToggleProps {
  id: string;
  label: string;
  description?: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  isDisabled?: boolean;
}

/** An on/off switch with a spring knob. The whole row is the touch target. */
export const Toggle = ({
  id,
  label,
  description,
  isChecked,
  onChange,
  isDisabled = false,
}: ToggleProps) => (
  <div className="flex min-h-11 items-center justify-between gap-4">
    <div className="flex flex-col">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {description && (
        <p id={`${id}-description`} className="text-content-muted text-xs">
          {description}
        </p>
      )}
    </div>
    <Switch.Root
      id={id}
      checked={isChecked}
      onCheckedChange={onChange}
      disabled={isDisabled}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cn(
        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-(--duration-quick)',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isChecked ? 'bg-accent' : 'bg-surface-3',
      )}
    >
      <Switch.Thumb asChild>
        <m.span
          animate={{ x: isChecked ? 20 : 0 }}
          whileTap={{ scale: 0.9 }}
          transition={SPRING.snappy}
          className="shadow-2 block size-6 rounded-full bg-white"
        />
      </Switch.Thumb>
    </Switch.Root>
  </div>
);
