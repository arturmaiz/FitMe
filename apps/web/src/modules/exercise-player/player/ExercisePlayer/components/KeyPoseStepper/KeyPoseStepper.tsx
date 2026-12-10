import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { t } from '@shared/i18n/t';

interface KeyPoseStepperProps {
  count: number;
  index: number;
  onIndexChange: (index: number) => void;
}

/** Reduced motion: step through the movement's key poses instead of watching it play. */
export const KeyPoseStepper = ({ count, index, onIndexChange }: KeyPoseStepperProps) => (
  <div className="flex items-center gap-2">
    <Button
      variant="secondary"
      size="sm"
      aria-label={t('player.previousPose')}
      disabled={count < 2}
      onClick={() => {
        onIndexChange((index - 1 + count) % count);
      }}
    >
      <Icon name="chevronLeft" size={18} />
    </Button>
    <span className="text-content-secondary text-xs tabular-nums">
      {t('player.poseOf', { current: index + 1, total: count })}
    </span>
    <Button
      variant="secondary"
      size="sm"
      aria-label={t('player.nextPose')}
      disabled={count < 2}
      onClick={() => {
        onIndexChange((index + 1) % count);
      }}
    >
      <Icon name="chevronRight" size={18} />
    </Button>
  </div>
);
