import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { fade, shake } from '../../motion/variants';

interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'placeholder' | 'size'
> {
  label: string;
  /** Inline validation message; the field shakes softly when one appears. */
  error?: string | undefined;
  hint?: string;
  /** Shows a success tick once the value is valid. */
  isValid?: boolean;
  trailing?: ReactNode;
  ref?: React.Ref<HTMLInputElement>;
}

/** Text input with a floating label, inline validation and a success tick. */
export const TextField = ({
  label,
  error,
  hint,
  isValid = false,
  trailing,
  className,
  id: idProp,
  ...rest
}: TextFieldProps) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const messageId = `${id}-message`;
  const hasError = error !== undefined && error !== '';
  const message = hasError ? error : hint;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <motion.div
        variants={shake}
        animate={hasError ? 'shake' : 'idle'}
        className={cn(
          'relative flex items-center rounded-md border bg-surface-1 transition-colors focus-within:border-accent',
          hasError ? 'border-danger' : 'border-border',
        )}
      >
        <input
          id={id}
          placeholder=" "
          aria-invalid={hasError}
          aria-describedby={message === undefined ? undefined : messageId}
          className="peer h-14 w-full bg-transparent px-4 pt-5 pb-1.5 text-body text-content-primary outline-none"
          {...rest}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute top-4 left-4 origin-[0_0] -translate-y-2.5 scale-[0.8] text-body text-content-muted transition-transform duration-(--duration-quick) ease-(--ease-standard) peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-2.5 peer-focus:scale-[0.8]"
        >
          {label}
        </label>
        <div className="flex items-center gap-2 pr-3">
          <AnimatePresence>
            {isValid && !hasError && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={SPRING.bouncy}
                className="text-success"
              >
                <Check aria-hidden size={18} strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
          {trailing}
        </div>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        {message !== undefined && (
          <motion.p
            key={hasError ? 'error' : 'hint'}
            id={messageId}
            variants={fade}
            initial="initial"
            animate="animate"
            exit="exit"
            role={hasError ? 'alert' : undefined}
            className={cn('px-1 text-caption', hasError ? 'text-danger' : 'text-content-muted')}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};
