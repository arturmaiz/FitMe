import { m } from 'motion/react';

interface MannequinLoaderProps {
  label: string;
  size?: number;
}

/** Body parts in assembly order: head, torso, then limbs. */
const PARTS = [
  { kind: 'circle', cx: 50, cy: 16, r: 9 },
  { kind: 'rect', x: 40, y: 29, width: 20, height: 30, rx: 8 },
  { kind: 'rect', x: 26, y: 31, width: 9, height: 28, rx: 4.5 },
  { kind: 'rect', x: 65, y: 31, width: 9, height: 28, rx: 4.5 },
  { kind: 'rect', x: 40, y: 62, width: 9, height: 34, rx: 4.5 },
  { kind: 'rect', x: 51, y: 62, width: 9, height: 34, rx: 4.5 },
] as const;

/** Each part pops in after the previous one, holds, and the whole figure resets together. */
const partMotion = (index: number) => ({
  initial: { opacity: 0, scale: 0.4, y: -8 },
  animate: { opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 0.9], y: [-8, 0, 0, 0] },
  transition: {
    duration: 2.4,
    delay: index * 0.12,
    repeat: Infinity,
    repeatDelay: 0.3,
    times: [0, 0.2, 0.85, 1],
    ease: 'easeOut' as const,
  },
  style: { transformOrigin: 'center', transformBox: 'fill-box' as const },
});

/**
 * Shown while the 3D player's chunk loads: a flat mannequin assembling from primitives, matching
 * the 3D mannequin's proportions so the swap feels continuous.
 */
export const MannequinLoader = ({ label, size = 120 }: MannequinLoaderProps) => (
  <div role="status" aria-label={label} className="flex items-center justify-center">
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {PARTS.map((shape, index) =>
        shape.kind === 'circle' ? (
          <m.circle
            key={index}
            {...partMotion(index)}
            cx={shape.cx}
            cy={shape.cy}
            r={shape.r}
            fill="var(--color-accent)"
          />
        ) : (
          <m.rect
            key={index}
            {...partMotion(index)}
            x={shape.x}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            rx={shape.rx}
            fill="var(--color-surface-3)"
          />
        ),
      )}
    </svg>
  </div>
);
