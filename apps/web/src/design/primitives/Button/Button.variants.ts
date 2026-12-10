export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonStatus = 'idle' | 'loading' | 'success';

export const BUTTON_BASE =
  'relative inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent shadow-glow hover:bg-accent-strong data-[status=success]:bg-success',
  secondary: 'bg-surface-3 text-content-primary hover:bg-border',
  ghost: 'bg-transparent text-content-primary hover:bg-surface-2',
  danger: 'bg-danger text-on-danger hover:opacity-90',
};

/** Every size keeps a 44 px touch target; `sm` extends its hit area with padding. */
export const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-caption',
  md: 'min-h-11 px-5 text-body',
  lg: 'min-h-14 px-7 text-title-sm',
};
