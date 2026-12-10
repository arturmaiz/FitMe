import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { Tabs } from '@design/primitives/Tabs';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { SPEEDS, type Speed } from './speeds';

import type { CameraPreset } from '../../../../engine/types';

interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayingChange: (isPlaying: boolean) => void;
  speed: Speed;
  onSpeedChange: (speed: Speed) => void;
  camera: CameraPreset;
  onCameraChange: (camera: CameraPreset) => void;
  isHighlighting: boolean;
  onHighlightingChange: (isHighlighting: boolean) => void;
  /** Hidden when reduced motion swaps playback for key poses. */
  canPlay: boolean;
}

const CAMERAS: readonly { value: CameraPreset; label: string }[] = [
  { value: 'front', label: t('player.camera.front') },
  { value: 'side', label: t('player.camera.side') },
  { value: 'diagonal', label: t('player.camera.diagonal') },
];

export const PlayerControls = ({
  isPlaying,
  onPlayingChange,
  speed,
  onSpeedChange,
  camera,
  onCameraChange,
  isHighlighting,
  onHighlightingChange,
  canPlay,
}: PlayerControlsProps) => (
  <div className="flex flex-wrap items-center gap-2">
    {canPlay && (
      <>
        <Button
          variant="secondary"
          size="sm"
          aria-label={isPlaying ? t('player.pause') : t('player.play')}
          onClick={() => {
            onPlayingChange(!isPlaying);
          }}
        >
          <Icon name={isPlaying ? 'pause' : 'play'} size={18} />
        </Button>
        <div
          role="group"
          aria-label={t('player.speed')}
          className="bg-surface-2 flex rounded-lg p-0.5"
        >
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={speed === value}
              onClick={() => {
                onSpeedChange(value);
              }}
              className={cn(
                'min-h-8 rounded-md px-2.5 text-xs font-medium tabular-nums transition-colors',
                speed === value
                  ? 'bg-surface-0 text-content-primary shadow-1'
                  : 'text-content-secondary',
              )}
            >
              {t('player.speedValue', { n: value })}
            </button>
          ))}
        </div>
      </>
    )}
    <Button
      variant={isHighlighting ? 'secondary' : 'ghost'}
      size="sm"
      aria-pressed={isHighlighting}
      onClick={() => {
        onHighlightingChange(!isHighlighting);
      }}
    >
      {t('player.muscles')}
    </Button>
    <Tabs
      label={t('player.camera')}
      items={CAMERAS}
      value={camera}
      onValueChange={onCameraChange}
      className="ml-auto min-w-56"
    />
  </div>
);
