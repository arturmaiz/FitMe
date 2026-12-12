import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { applyStoredTheme } from '@design/theme';
import { registerServiceWorker } from '@shared/lib/pwa/registerServiceWorker';

import { App } from './App';
import './styles/globals.css';

// Before the first render, so a light-theme user never sees a dark flash.
applyStoredTheme();
registerServiceWorker();

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
