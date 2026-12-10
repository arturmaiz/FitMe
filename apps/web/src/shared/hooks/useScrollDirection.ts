import { useEffect, useState } from 'react';

export type ScrollDirection = 'up' | 'down';

/**
 * Reports the last meaningful scroll direction of the window. Small movements below `threshold`
 * are ignored, and the page top always counts as `up` so hidden chrome comes back.
 */
export const useScrollDirection = (threshold = 8): ScrollDirection => {
  const [direction, setDirection] = useState<ScrollDirection>('up');

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y <= 0) setDirection('up');
      else if (Math.abs(y - lastY) >= threshold) setDirection(y > lastY ? 'down' : 'up');
      else return;
      lastY = y;
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [threshold]);

  return direction;
};
