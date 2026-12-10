import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { applyStoredTheme } from '@design/theme';
import { t } from '@shared/i18n/t';
import { captureInstallPrompt } from '@shared/lib/pwa/installPrompt';
import { registerServiceWorker } from '@shared/lib/pwa/registerServiceWorker';

import { App } from './App';
import './styles/globals.css';

// Before the first render, so a light-theme user never sees a dark flash.
applyStoredTheme();
// The install event fires once, early; keep it for the Install button.
captureInstallPrompt();
// A new version waits for the user, so an update never interrupts a workout.
// The toast module loads on demand so it stays out of the entry chunk.
registerServiceWorker((applyUpdate) => {
  void import('@design/feedback/Toast').then(({ toast }) =>
    toast(t('app.updateReady'), {
      duration: Infinity,
      action: { label: t('app.updateAction'), onClick: applyUpdate },
    }),
  );
});

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
