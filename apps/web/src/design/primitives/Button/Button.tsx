import { AnimatePresence, type HTMLMotionProps, m } from 'motion/react';
import { type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { Spinner } from '../../feedback/Spinner';
import { Icon } from '../../icons/Icon';
import { pop, SPRING } from '../../motion';
import { useMagnetic } from './useMagnetic';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner in place of the label and blocks clicks. */
  isLoading?: boolean;
  /** Briefly shows a check in place of the label after a successful action. */
  isSuccess?: boolean;
  /** Desktop cursor pull; meant for the one primary CTA on a screen. */
  isMagnetic?: boolean;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent shadow-1 hover:bg-accent-strong hover:shadow-glow transition-[background-color,box-shadow]',
  secondary:
    'border-border-strong text-content-primary hover:bg-surface-2 border transition-colors',
  ghost: 'text-content-secondary hover:bg-surface-2 hover:text-content-primary transition-colors',
  danger: 'bg-danger text-on-danger hover:brightness-110',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 text-sm rounded-full',
  md: 'min-h-11 px-5 text-sm rounded-full',
  lg: 'min-h-13 px-6 text-base rounded-full',
};

type ButtonState = 'idle' | 'loading' | 'success';

/**
 * Press scale (0.97) with a spring release. The label morphs to a spinner while loading and to a
 * check on success; the button keeps its width throughout because the label stays in the layout.
 */
export const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isSuccess = false,
  isMagnetic = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) => {
  const magnetic = useMagnetic(isMagnetic);
  const state: ButtonState = isLoading ? 'loading' : isSuccess ? 'success' : 'idle';

  return (
    <m.button
      type={type}
      disabled={disabled === true || isLoading}
      aria-busy={isLoading}
      whileTap={{ scale: 0.98 }}
      transition={SPRING.snappy}
      style={magnetic.style}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 font-semibold select-none',
        isLoading ? 'cursor-wait' : 'disabled:cursor-not-allowed disabled:opacity-50',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'inline-flex items-center gap-2 transition-opacity duration-(--duration-quick)',
          state !== 'idle' && 'opacity-0',
        )}
      >
        {children}
      </span>
      <AnimatePresence initial={false}>
        {state !== 'idle' && (
          <m.span
            key={state}
            variants={pop}
            initial="initial"
            animate="enter"
            exit="exit"
            className="absolute inset-0 flex items-center justify-center"
          >
            {state === 'loading' ? <Spinner size="sm" /> : <Icon name="check" size={18} />}
          </m.span>
        )}
      </AnimatePresence>
    </m.button>
  );
};
