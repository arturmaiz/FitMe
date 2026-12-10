import { AnimatePresence, m, type Variants } from 'motion/react';
import { type ReactNode } from 'react';

import { Icon } from '../../icons/Icon';
import { pop } from '../../motion';

interface FieldProps {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  /** Shows a success tick next to the label once the value is known to be valid. */
  isValid?: boolean;
  children: ReactNode;
}

const SHAKE: Variants = {
  still: { x: 0 },
  shake: { x: [0, -6, 5, -3, 2, 0], transition: { duration: 0.36, ease: 'easeOut' } },
};

/**
 * Label, control, hint and error message, wired together for assistive tech. The control shakes
 * softly when an error appears (a transform, so reduced motion turns it off).
 */
export const Field = ({ id, label, error, hint, isValid = false, children }: FieldProps) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center gap-1.5">
      <label htmlFor={id} className="text-content-secondary text-sm font-medium">
        {label}
      </label>
      <AnimatePresence>
        {isValid && !error && (
          <m.span
            key="valid"
            variants={pop}
            initial="initial"
            animate="enter"
            exit="exit"
            className="text-success"
          >
            <Icon name="check" size={16} />
          </m.span>
        )}
      </AnimatePresence>
    </div>
    <m.div variants={SHAKE} initial={false} animate={error ? 'shake' : 'still'}>
      {children}
    </m.div>
    {hint && !error && (
      <p id={`${id}-hint`} className="text-content-muted text-xs">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} role="alert" className="text-danger text-xs">
        {error}
      </p>
    )}
  </div>
);
