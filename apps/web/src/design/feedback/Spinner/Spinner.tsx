import { cn } from '@shared/utils/cn';

interface SpinnerProps {
  size?: 'sm' | 'md';
  label?: string;
}

export const Spinner = ({ size = 'md', label }: SpinnerProps) => (
  <span
    role={label ? 'status' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={cn(
      'inline-block animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none',
      size === 'sm' ? 'size-4' : 'size-6',
    )}
  />
);
