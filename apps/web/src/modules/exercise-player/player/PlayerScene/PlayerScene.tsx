import { type RefObject, useMemo, useRef } from 'react';

import type { Muscle } from '@hayde/domain';

import { Mannequin } from '../../mannequin/Mannequin';
import { highlightedSegments } from '../../mannequin/muscleSegments';
import { Mat } from '../../props/Mat';
import { propAttachments } from '../../props/propAttachments';
import { usePalette } from '../usePalette';
import { CameraRig } from './components/CameraRig';
import { useAnimator } from './useAnimator';

import type { CameraPreset, ExerciseAnimation } from '../../engine/types';
import type { JointRefs } from '../../mannequin/components/JointGroup';

interface PlayerSceneProps {
  animation: ExerciseAnimation;
  camera: CameraPreset;
  isPlaying: boolean;
  speed: number;
  seek: { t: number } | null;
  targetMuscles: readonly Muscle[];
  isHighlighting: boolean;
  onPhaseChange: (index: number) => void;
}

/** Everything inside the canvas: lights, floor, props, the mannequin and the camera. */
export const PlayerScene = ({
  animation,
  camera,
  isPlaying,
  speed,
  seek,
  targetMuscles,
  isHighlighting,
  onPhaseChange,
}: PlayerSceneProps) => {
  const palette = usePalette();
  const jointsRef: RefObject<JointRefs> = useRef({});
  const highlighted = useMemo(
    () => (isHighlighting ? highlightedSegments(targetMuscles) : new Set<string>()),
    [isHighlighting, targetMuscles],
  );
  const attachments = useMemo(
    () => propAttachments(animation.props, palette),
    [animation.props, palette],
  );

  useAnimator({ animation, jointsRef, isPlaying, speed, seek, onPhaseChange });

  return (
    <>
      <hemisphereLight args={[0xffffff, 0x444455, 1.6]} />
      <directionalLight position={[2.5, 4, 3]} intensity={1.8} />
      <directionalLight position={[-3, 2, -2]} intensity={0.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.7, 64]} />
        <meshStandardMaterial color={palette.floor} roughness={1} />
      </mesh>
      {animation.props.includes('mat') && <Mat color={palette.mat} />}
      <Mannequin
        jointsRef={jointsRef}
        highlighted={highlighted}
        palette={palette}
        attachments={attachments}
      />
      <CameraRig preset={camera} framing={animation.framing} />
    </>
  );
};
