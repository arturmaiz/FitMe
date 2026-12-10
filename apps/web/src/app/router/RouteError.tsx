import { ErrorState } from '@design/feedback';

/** Router error boundary: a friendly error with a reload; details go to the console only. */
export const RouteError = () => (
  <main className="grid min-h-dvh place-items-center px-6">
    <ErrorState
      onRetry={() => {
        window.location.reload();
      }}
    />
  </main>
);
