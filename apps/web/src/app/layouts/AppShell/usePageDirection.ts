import { useState } from 'react';

import type { PageDirection } from '@design/motion';

import { TAB_ROOTS } from './navItems';

const depth = (pathname: string) => pathname.split('/').filter(Boolean).length;

const directionBetween = (from: string, to: string): PageDirection => {
  if (TAB_ROOTS.has(from) && TAB_ROOTS.has(to)) return 'tab';
  return depth(to) >= depth(from) ? 'forward' : 'back';
};

/** Tab switches cross-fade; going deeper slides forward and coming back slides back. */
export const usePageDirection = (pathname: string): PageDirection => {
  const [state, setState] = useState<{ pathname: string; direction: PageDirection }>({
    pathname,
    direction: 'tab',
  });
  if (state.pathname !== pathname) {
    const direction = directionBetween(state.pathname, pathname);
    setState({ pathname, direction });
    return direction;
  }
  return state.direction;
};
