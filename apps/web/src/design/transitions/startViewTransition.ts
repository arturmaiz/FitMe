import { flushSync } from 'react-dom';

/** True when the browser supports same-document View Transitions. */
export const supportsViewTransitions = (): boolean =>
  typeof document !== 'undefined' && 'startViewTransition' in document;

/**
 * Runs a React state update inside a View Transition when supported (and motion is allowed), and
 * as a plain update otherwise. Returns the transition so callers can animate its pseudo-elements.
 */
export const startViewTransition = (
  update: () => void,
  { isReduced = false }: { isReduced?: boolean } = {},
): ViewTransition | null => {
  if (isReduced || !supportsViewTransitions()) {
    update();
    return null;
  }
  return document.startViewTransition(() => {
    flushSync(update);
  });
};
