import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react';

import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { DURATION } from '../../motion/durations';
import { SPRING } from '../../motion/springs';
import { useReducedMotionPref } from '../../motion/useReducedMotionPref';
import { Spinner } from '../Spinner';
import {
  BUTTON_BASE,
  BUTTON_SIZE,
  BUTTON_VARIANT,
  type ButtonSize,
  type ButtonStatus,
  type ButtonVariant,
} from './Button.variants';
import { useMagnetic } from './useMagnetic';

import type { PointerEvent, ReactNode } from 'react';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** `loading` swaps the label for a spinner; `success` for a drawn check. Width never changes. */
  status?: ButtonStatus;
  leadingIcon?: ReactNode;
  isFullWidth?: boolean;
  /** Desktop only: the button leans toward the cursor. Use for the main CTA of a screen. */
  isMagnetic?: boolean;
}

const overlay = {
  initial: { opacity: 0, scale: 0.6 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.6 },
};

/** Pressable with a spring press, an optional glow and a label → spinner → ✓ morph. */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  status = 'idle',
  leadingIcon,
  isFullWidth = false,
  isMagnetic = false,
  className,
  disabled,
  type = 'button',
  onPointerMove,
  onPointerLeave,
  ...rest
}: ButtonProps) => {
  const isReduced = useReducedMotionPref();
  const magnetic = useMagnetic(isMagnetic && !isReduced);
  const isBusy = status !== 'idle';

  return (
    <motion.button
      type={type}
      disabled={disabled === true || status === 'loading'}
      aria-busy={status === 'loading'}
      data-status={status}
      whileTap={{ scale: 0.97 }}
      transition={SPRING.snappy}
      style={{ x: magnetic.x, y: magnetic.y }}
      onPointerMove={(event: PointerEvent<HTMLButtonElement>) => {
        magnetic.onPointerMove(event);
        onPointerMove?.(event);
      }}
      onPointerLeave={(event: PointerEvent<HTMLButtonElement>) => {
        magnetic.onPointerLeave();
        onPointerLeave?.(event);
      }}
      className={cn(
        BUTTON_BASE,
        BUTTON_VARIANT[variant],
        BUTTON_SIZE[size],
        isFullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      <motion.span
        className="inline-flex items-center gap-2"
        animate={{ opacity: isBusy ? 0 : 1 }}
        transition={{ duration: DURATION.quick }}
      >
        {leadingIcon}
        {children}
      </motion.span>
      <AnimatePresence initial={false}>
        {status === 'loading' && (
          <motion.span
            key="loading"
            {...overlay}
            className="absolute inset-0 grid place-items-center"
          >
            <Spinner size={20} label={t('common.loading')} />
          </motion.span>
        )}
        {status === 'success' && (
          <motion.span
            key="success"
            {...overlay}
            transition={SPRING.bouncy}
            className="absolute inset-0 grid place-items-center"
          >
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: DURATION.base, delay: 0.05 }}
              />
            </svg>
            <span className="sr-only">{t('common.done')}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
