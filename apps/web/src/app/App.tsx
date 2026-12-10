import { RouterProvider } from 'react-router';

import { AppProviders } from './providers/AppProviders';
import { router } from './router/routes';

export const App = () => (
  <AppProviders>
    <RouterProvider router={router} />
  </AppProviders>
);
