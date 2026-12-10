import { Toaster as SonnerToaster } from 'sonner';

import { useTheme } from '../../theme/useTheme';

/**
 * Mount once at the app root. Toasts stack, can be swiped away, and announce themselves through a
 * live region. Use `toast()` from this folder to show one, with an `action` for undo.
 */
export const Toaster = () => {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme}
      position="top-center"
      offset={{ top: 'calc(var(--safe-top) + 12px)' }}
      gap={8}
      visibleToasts={3}
      toastOptions={{
        classNames: {
          toast:
            '!rounded-lg !border !border-border !bg-surface-2 !text-content-primary !shadow-3 !font-sans',
          description: '!text-content-secondary',
          actionButton: '!bg-accent !text-on-accent !font-semibold !rounded-full',
          cancelButton: '!bg-surface-3 !text-content-primary !rounded-full',
          success: '[&_[data-icon]]:!text-success',
          error: '[&_[data-icon]]:!text-danger',
          warning: '[&_[data-icon]]:!text-warning',
        },
      }}
    />
  );
};
