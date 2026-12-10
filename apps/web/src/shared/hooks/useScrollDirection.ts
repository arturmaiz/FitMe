import { useEffect, useState } from 'react';

/** Minimum scroll distance in px before the direction flips, so small jitters are ignored. */
const THRESHOLD = 8;

/**
 * `down` after the user scrolls down past the top, `up` otherwise. Used to hide floating chrome
 * (the bottom tab bar) while reading and bring it back on the first scroll up.
 */
export const useScrollDirection = (): 'up' | 'down' => {
  const [direction, setDirection] = useState<'up' | 'down'>('up');

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - lastY) < THRESHOLD) return;
        setDirection(y > lastY && y > 64 ? 'down' : 'up');
        lastY = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return direction;
};
