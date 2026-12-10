import { useEffect, useRef, useState } from 'react';

const TICK_MS = 250;

/**
 * Seconds left until `endsAt` (epoch ms), ticking a few times a second. Calls `onDone` once when
 * it reaches zero. Computed from the clock, not counted down, so a reload or a backgrounded tab
 * shows the right time.
 */
export const useCountdown = (endsAt: number, onDone: () => void): number => {
  const [now, setNow] = useState(Date.now);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) {
        window.clearInterval(id);
        onDoneRef.current();
      }
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [endsAt]);

  return Math.max(0, (endsAt - now) / 1000);
};
