import { createBrowserRouter } from 'react-router';

import { HomePage } from '@features/today';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
]);
