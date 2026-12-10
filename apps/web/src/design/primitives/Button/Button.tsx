import { type ButtonHTMLAttributes } from 'react';

import { cn } from '@shared/utils/cn';

import { Spinner } from '../../feedback/Spinner';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[var(--color-accent)] text-[var(--color-on-accent)] hover:brightness-110',
  secondary:
    'bg-[var(--color-surface-2)] text-[var(--color-content-primary)] hover:bg-[var(--color-surface-3)]',
  ghost: 'text-[var(--color-content-secondary)] hover:bg-[var(--color-surface-2)]',
  danger: 'bg-[var(--color-danger)] text-white hover:brightness-110',
};

export const Button = ({
  variant = 'primary',
  isLoading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled === true || isLoading}
    aria-busy={isLoading}
    className={cn(
      'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium',
      'transition-transform duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]',
      VARIANT_CLASSES[variant],
      className,
    )}
    {...props}
  >
    {isLoading && <Spinner size="sm" />}
    {children}
  </button>
);
