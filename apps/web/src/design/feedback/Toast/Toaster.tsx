import { Toaster as SonnerToaster } from 'sonner';

import { useTheme } from '../../theme';

/**
 * Mount once in the app. Toasts stack, expand on hover, swipe away, and sit above the mobile tab
 * bar. Sonner announces them in an ARIA live region.
 */
export const Toaster = () => {
  const { theme } = useTheme();
  return (
    <SonnerToaster
      theme={theme}
      position="bottom-center"
      offset={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
      mobileOffset={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
      gap={8}
      visibleToasts={3}
      toastOptions={{
        classNames: {
          toast:
            '!glass !border-border !text-content-primary !shadow-3 !rounded-2xl !font-sans !text-sm',
          description: '!text-content-secondary',
          actionButton: '!bg-accent !text-on-accent !rounded-lg !font-medium',
          cancelButton: '!bg-surface-3 !text-content-primary !rounded-lg',
        },
      }}
    />
  );
};
