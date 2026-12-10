import type { Muscle } from '@hayde/domain';

import { heatColor, type HeatLevel } from '@design/tokens';

import { BACK_MUSCLES, FRONT_MUSCLES, SILHOUETTE_LIMBS } from './muscleShapes';

interface MuscleFigureProps {
  view: 'front' | 'back';
  caption: string;
  levels: Partial<Record<Muscle, HeatLevel>>;
}

/**
 * A stylized figure with each muscle shaded by its level. Decorative: the ranked list beside it
 * carries the same values as text.
 */
export const MuscleFigure = ({ view, caption, levels }: MuscleFigureProps) => {
  const shapes = view === 'front' ? FRONT_MUSCLES : BACK_MUSCLES;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg aria-hidden viewBox="0 0 100 200" className="h-56 w-28">
        <g fill="var(--color-surface-3)" stroke="var(--color-surface-3)" strokeLinecap="round">
          <circle cx={50} cy={18} r={11} stroke="none" />
          <rect x={33} y={34} width={34} height={70} rx={14} stroke="none" />
          <rect x={35} y={92} width={30} height={24} rx={10} stroke="none" />
          {SILHOUETTE_LIMBS.map(([x1, y1, x2, y2, width]) => (
            <line
              key={`${String(x1)}-${String(y1)}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={width}
            />
          ))}
        </g>
        {Object.entries(shapes).map(([muscle, ellipses]) =>
          ellipses.map(([cx, cy, rx, ry, tilt = 0], index) => (
            <ellipse
              key={`${muscle}-${String(index)}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              transform={`rotate(${String(tilt)} ${String(cx)} ${String(cy)})`}
              fill={heatColor(levels[muscle as Muscle] ?? 0)}
              stroke="var(--color-surface-1)"
              strokeWidth={1}
            />
          )),
        )}
      </svg>
      <figcaption className="text-content-muted text-xs">{caption}</figcaption>
    </figure>
  );
};
