import { m } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { Icon } from '../../icons/Icon';
import { DURATION, EASING } from '../../motion';

interface CareTapeProps {
  /** What the plan is working around, e.g. "Working around your knee and lower back". */
  label: string;
  /** Plays the strip being applied once, for the screen's one entrance moment. */
  shouldApply?: boolean;
  className?: string;
}

/*
 * Torn ends, like a strip of kinesiology tape cut by hand. The polygon is static: only the
 * apply animation moves, and it moves with `transform`.
 */
const TORN_EDGES =
  'polygon(0 8%, 1.2% 0, 98.6% 0, 100% 14%, 99% 34%, 100% 52%, 98.8% 74%, 100% 100%, 1.4% 100%, 0 86%, 1% 64%, 0 44%, 1.1% 24%)';

/**
 * The tape-pink strip that names the body regions a plan protects. Pink is reserved for this job
 * across the app, so it always means "we are working around this". The strip is the Today
 * screen's single bold element: keep it to one per screen.
 */
export const CareTape = ({ label, shouldApply = false, className }: CareTapeProps) => (
  <m.p
    initial={shouldApply ? { scaleX: 0, opacity: 0 } : false}
    animate={{ scaleX: 1, opacity: 1 }}
    transition={{ duration: DURATION.slow, ease: EASING.emphasized, delay: DURATION.quick }}
    style={{ clipPath: TORN_EDGES, transformOrigin: 'left center' }}
    className={cn(
      'bg-care text-on-care inline-flex -rotate-[1.5deg] items-center gap-2 py-1.5 pr-4 pl-3 font-semibold [font-stretch:88%]',
      className,
    )}
  >
    <Icon name="shield" size={18} />
    {label}
  </m.p>
);
