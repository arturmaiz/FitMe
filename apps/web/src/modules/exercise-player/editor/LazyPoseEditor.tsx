import { lazy, Suspense } from 'react';

import { SplashLoader } from '@design/loaders/SplashLoader';
import { t } from '@shared/i18n/t';

// Loaded on demand so the editor (and three.js) never reach another page's chunk.
const PoseEditor = lazy(async () => ({
  default: (await import('./PoseEditor')).PoseEditor,
}));

export const LazyPoseEditor = () => (
  <Suspense fallback={<SplashLoader label={t('common.loading')} />}>
    <PoseEditor />
  </Suspense>
);
