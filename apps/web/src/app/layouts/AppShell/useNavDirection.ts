import { useState } from 'react';

import { type NavDirection } from '@design/transitions/PageTransition';

const depth = (pathname: string) => pathname.split('/').filter(Boolean).length;
const section = (pathname: string) => pathname.split('/')[1] ?? '';

/**
 * Classifies each navigation for PageTransition: a change of top-level section is a `tab` switch;
 * within a section, going deeper is `forward` and going up is `back`.
 */
export const useNavDirection = (pathname: string): NavDirection => {
  const [previous, setPrevious] = useState(pathname);
  const [direction, setDirection] = useState<NavDirection>('tab');

  if (pathname !== previous) {
    setPrevious(pathname);
    if (section(pathname) !== section(previous)) setDirection('tab');
    else setDirection(depth(pathname) >= depth(previous) ? 'forward' : 'back');
  }

  return direction;
};
