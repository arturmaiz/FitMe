import { Button } from '@design/primitives/Button';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { Keyframe } from '../../../../engine/types';

interface KeyframeListProps {
  keyframes: readonly Keyframe[];
  selected: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onRemove: () => void;
}

export const KeyframeList = ({
  keyframes,
  selected,
  onSelect,
  onAdd,
  onRemove,
}: KeyframeListProps) => (
  <div className="flex flex-wrap items-center gap-2">
    {keyframes.map((keyframe, index) => (
      <button
        // Keyframes have no identity beyond their position in the loop.
        key={index}
        type="button"
        aria-pressed={index === selected}
        onClick={() => {
          onSelect(index);
        }}
        className={cn(
          'min-h-9 rounded-lg border px-3 text-sm tabular-nums',
          index === selected
            ? 'border-accent text-content-primary'
            : 'border-border text-content-secondary',
        )}
      >
        {t('poseEditor.keyframeAt', { t: keyframe.t })}
      </button>
    ))}
    <Button variant="secondary" size="sm" onClick={onAdd}>
      {t('poseEditor.addKeyframe')}
    </Button>
    <Button variant="ghost" size="sm" onClick={onRemove}>
      {t('poseEditor.removeKeyframe')}
    </Button>
  </div>
);
