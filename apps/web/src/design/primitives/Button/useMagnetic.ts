import { useMotionValue, useSpring, type MotionValue } from 'motion/react';

import { SPRING } from '../../motion/springs';

import type { PointerEvent } from 'react';

interface Magnetic {
  x: MotionValue<number>;
  y: MotionValue<number>;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
}

/** Pulls an element slightly toward a fine (mouse) pointer. Touch input is ignored. */
export const useMagnetic = (isEnabled: boolean, strength = 0.25): Magnetic => {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING.gentle);
  const y = useSpring(rawY, SPRING.gentle);

  return {
    x,
    y,
    onPointerMove: (event) => {
      if (!isEnabled || event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      rawX.set((event.clientX - rect.left - rect.width / 2) * strength);
      rawY.set((event.clientY - rect.top - rect.height / 2) * strength);
    },
    onPointerLeave: () => {
      rawX.set(0);
      rawY.set(0);
    },
  };
};
