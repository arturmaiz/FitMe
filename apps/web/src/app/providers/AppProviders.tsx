import { Toaster } from '@design/feedback';
import { MotionPreferenceProvider } from '@design/motion';
import { TooltipProvider } from '@design/primitives';
import { ThemeProvider } from '@design/theme';

import type { ReactNode } from 'react';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Composition root for app-wide providers. Query and Auth providers join in Phase 3; features
 * never mount providers themselves.
 */
export const AppProviders = ({ children }: AppProvidersProps) => (
  <MotionPreferenceProvider>
    <ThemeProvider>
      <TooltipProvider delayDuration={300}>
        {children}
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  </MotionPreferenceProvider>
);
