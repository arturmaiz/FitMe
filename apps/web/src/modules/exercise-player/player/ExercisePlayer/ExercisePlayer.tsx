import { Canvas } from '@react-three/fiber';
import { useCallback, useRef, useState } from 'react';

import type { Muscle } from '@hayde/domain';

import { useReducedMotionPref } from '@design/motion';
import { useMediaQuery } from '@shared/hooks/useMediaQuery';
import { t } from '@shared/i18n/t';

import { PlayerScene } from '../PlayerScene';
import { KeyPoseStepper } from './components/KeyPoseStepper';
import { PhaseCaption } from './components/PhaseCaption';
import { PlayerControls, type Speed } from './components/PlayerControls';
import { useInView } from './useInView';

import type { CameraPreset, ExerciseAnimation } from '../../engine/types';

export interface ExercisePlayerProps {
  animation: ExerciseAnimation;
  /** Exercise name, for the canvas's accessible label. */
  name: string;
  targetMuscles: readonly Muscle[];
}

/**
 * The 3D demonstration: an animated mannequin with orbit and zoom, camera presets, speed control,
 * target-muscle highlight and phase captions. With reduced motion it shows still key poses.
 */
export const ExercisePlayer = ({ animation, name, targetMuscles }: ExercisePlayerProps) => {
  const { shouldReduceMotion } = useReducedMotionPref();
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef);

  const [isPlaying, setIsPlaying] = useState(!shouldReduceMotion);
  const [speed, setSpeed] = useState<Speed>(1);
  const [camera, setCamera] = useState<CameraPreset>(animation.camera);
  const [isHighlighting, setIsHighlighting] = useState(true);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [keyPose, setKeyPose] = useState(0);
  const [seek, setSeek] = useState<{ t: number } | null>(null);

  const isAnimating = isPlaying && !shouldReduceMotion;
  const onPhaseChange = useCallback((index: number) => {
    setPhaseIndex(index);
  }, []);

  const showKeyPose = (index: number) => {
    setKeyPose(index);
    // Show the middle of the phase, where its position is most distinct.
    const phase = animation.phases[index];
    const next = animation.phases[index + 1]?.at ?? 1;
    if (phase) setSeek({ t: (phase.at + next) / 2 });
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={containerRef}
        role="img"
        aria-label={t('player.label', { name })}
        className="bg-surface-1 border-border relative aspect-[4/3] overflow-hidden rounded-2xl border sm:aspect-[16/10]"
      >
        <Canvas
          frameloop={isInView && isAnimating ? 'always' : 'demand'}
          dpr={[1, isCoarse ? 1.5 : 2]}
          camera={{ fov: 35, near: 0.1, far: 40 }}
          gl={{ antialias: true, powerPreference: 'low-power' }}
        >
          <PlayerScene
            animation={animation}
            camera={camera}
            isPlaying={isAnimating}
            speed={speed}
            seek={seek}
            targetMuscles={targetMuscles}
            isHighlighting={isHighlighting}
            onPhaseChange={onPhaseChange}
          />
        </Canvas>
      </div>
      <PhaseCaption phase={animation.phases[phaseIndex]} />
      <div className="flex flex-wrap items-center gap-3">
        {shouldReduceMotion && (
          <KeyPoseStepper
            count={animation.phases.length}
            index={keyPose}
            onIndexChange={showKeyPose}
          />
        )}
        <PlayerControls
          canPlay={!shouldReduceMotion}
          isPlaying={isPlaying}
          onPlayingChange={setIsPlaying}
          speed={speed}
          onSpeedChange={setSpeed}
          camera={camera}
          onCameraChange={setCamera}
          isHighlighting={isHighlighting}
          onHighlightingChange={setIsHighlighting}
        />
      </div>
    </div>
  );
};
