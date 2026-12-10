import { t } from '@shared/i18n/t';

import type { Vec3 } from '../../../../mannequin/skeleton';

const AXES = ['X', 'Y', 'Z'] as const;

interface JointSlidersProps {
  rotation: Vec3;
  onRotate: (axis: 0 | 1 | 2, degrees: number) => void;
}

/** One −180°…180° slider per rotation axis of the selected joint. */
export const JointSliders = ({ rotation, onRotate }: JointSlidersProps) => (
  <div className="flex flex-col gap-3">
    {AXES.map((axis, index) => {
      const id = `pose-axis-${axis}`;
      return (
        <div key={axis} className="flex items-center gap-3">
          <label htmlFor={id} className="w-24 text-sm">
            {t('poseEditor.axis', { axis })}
          </label>
          <input
            id={id}
            type="range"
            min={-180}
            max={180}
            step={1}
            value={rotation[index]}
            onChange={(event) => {
              onRotate(index as 0 | 1 | 2, Number(event.target.value));
            }}
            className="accent-accent flex-1"
          />
          <output htmlFor={id} className="w-12 text-right text-sm tabular-nums">
            {rotation[index]}°
          </output>
        </div>
      );
    })}
  </div>
);
