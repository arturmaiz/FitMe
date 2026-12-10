import { useMotionValue, useSpring } from 'motion/react';
import { type PointerEvent } from 'react';

import { SPRING } from '../../motion';

/** How far (px) the button may follow the cursor. */
const PULL = 6;

/**
 * Desktop-only "magnetic" pull: the button drifts slightly towards the cursor while hovered and
 * springs back on leave. Touch and pen input are ignored; Motion drops it under reduced motion.
 */
export const useMagnetic = (isEnabled: boolean) => {
  const x = useSpring(useMotionValue(0), SPRING.snappy);
  const y = useSpring(useMotionValue(0), SPRING.snappy);

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isEnabled || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - rect.left) / rect.width - 0.5) * 2 * PULL);
    y.set(((event.clientY - rect.top) / rect.height - 0.5) * 2 * PULL);
  };

  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return { style: isEnabled ? { x, y } : {}, onPointerMove, onPointerLeave };
};
