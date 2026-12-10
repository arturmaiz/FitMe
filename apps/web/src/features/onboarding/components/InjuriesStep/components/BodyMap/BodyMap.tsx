import type { BodyRegion, BodySide } from '@hayde/domain';

import type { HealthCondition } from '@features/injuries';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import {
  BODY_SPOTS,
  type BodySpot,
  FIGURE_HEIGHT,
  FIGURE_LIMBS,
  FIGURE_WIDTH,
} from './bodyMap.constants';
import { spotLabel } from './spotLabel';

const affects = (condition: HealthCondition, spot: BodySpot) =>
  condition.is_active &&
  condition.body_region === spot.region &&
  (condition.side === 'both' || spot.side === 'both' || condition.side === spot.side);

interface BodyMapProps {
  conditions: readonly HealthCondition[];
  onSelect: (region: BodyRegion, side: BodySide) => void;
}

/**
 * A tappable front-view figure. The drawing is decorative; each region is a real button with a
 * 44 px target, so the map works with a keyboard and a screen reader.
 */
export const BodyMap = ({ conditions, onSelect }: BodyMapProps) => (
  <div className="flex flex-col items-center gap-2">
    <div className="text-content-muted flex w-65 justify-between text-xs font-medium tracking-wide uppercase">
      <span>{t('bodyMap.yourRight')}</span>
      <span>{t('bodyMap.yourLeft')}</span>
    </div>
    <div className="relative aspect-[1/2] w-65">
      <svg
        aria-hidden
        viewBox={`0 0 ${String(FIGURE_WIDTH)} ${String(FIGURE_HEIGHT)}`}
        className="text-surface-3 absolute inset-0 size-full"
      >
        <g fill="currentColor" stroke="currentColor" strokeLinecap="round">
          <circle cx={100} cy={36} r={22} stroke="none" />
          <rect x={66} y={74} width={68} height={128} rx={28} stroke="none" />
          <rect x={72} y={180} width={56} height={50} rx={20} stroke="none" />
          {FIGURE_LIMBS.map(([x1, y1, x2, y2, width]) => (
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
      </svg>

      <ul aria-label={t('bodyMap.label')} className="absolute inset-0">
        {BODY_SPOTS.map((spot) => {
          const matches = conditions.filter((condition) => affects(condition, spot));
          const severity = Math.max(0, ...matches.map((condition) => condition.severity));
          const label = spotLabel(spot.region, spot.side);
          return (
            <li
              key={`${spot.region}-${spot.side}`}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${String((spot.x / FIGURE_WIDTH) * 100)}%`,
                top: `${String((spot.y / FIGURE_HEIGHT) * 100)}%`,
              }}
            >
              <button
                type="button"
                aria-label={severity > 0 ? t('bodyMap.recorded', { spot: label }) : label}
                className="group focus-visible:ring-accent grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2"
                onClick={() => {
                  onSelect(spot.region, spot.side);
                }}
              >
                <span className="relative grid place-items-center">
                  {severity > 0 && (
                    <span
                      aria-hidden
                      className={cn(
                        'absolute size-6 animate-ping rounded-full opacity-40 motion-reduce:animate-none',
                        severity === 3 ? 'bg-danger' : 'bg-warning',
                      )}
                    />
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      'relative size-4 rounded-full border-2 transition-transform duration-(--duration-quick) group-hover:scale-125 group-active:scale-90',
                      severity === 0 && 'border-accent bg-surface-1',
                      severity > 0 && severity < 3 && 'border-warning bg-warning',
                      severity === 3 && 'border-danger bg-danger',
                    )}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  </div>
);
