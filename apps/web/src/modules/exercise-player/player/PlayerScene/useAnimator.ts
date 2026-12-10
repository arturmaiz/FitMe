import { useFrame, useThree } from '@react-three/fiber';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { type Vector3 } from 'three';

import { placeOnGround } from '../../engine/grounding';
import { compileAnimation } from '../../engine/interpolate';
import { advance, phaseIndexAt } from '../../engine/timeline';
import { JOINT_NAMES } from '../../mannequin/skeleton';

import type { ExerciseAnimation } from '../../engine/types';
import type { JointRefs } from '../../mannequin/components/JointGroup';

interface AnimatorOptions {
  animation: ExerciseAnimation;
  jointsRef: RefObject<JointRefs>;
  isPlaying: boolean;
  speed: number;
  /** Jump to this loop position (0–1). A new object each time, so the same value can repeat. */
  seek: { t: number } | null;
  onPhaseChange: (index: number) => void;
}

/** Drives the mannequin from the animation timeline, outside React's render cycle. */
export const useAnimator = ({
  animation,
  jointsRef,
  isPlaying,
  speed,
  seek,
  onPhaseChange,
}: AnimatorOptions) => {
  const invalidate = useThree((state) => state.invalidate);
  const compiled = useMemo(() => compileAnimation(animation), [animation]);
  const timeRef = useRef(0);
  const anchorRef = useRef<Vector3 | null>(null);
  const phaseRef = useRef(-1);

  useEffect(() => {
    timeRef.current = 0;
    anchorRef.current = null;
    phaseRef.current = -1;
    invalidate();
  }, [animation, invalidate]);

  useEffect(() => {
    if (!seek) return;
    timeRef.current = seek.t;
    invalidate();
  }, [seek, invalidate]);

  useFrame((_, delta) => {
    const joints = jointsRef.current;
    const pelvis = joints.pelvis;
    if (!pelvis) return;
    // Clamp delta so a backgrounded tab doesn't jump a whole loop on return.
    if (isPlaying)
      timeRef.current = advance(timeRef.current, Math.min(delta, 0.1), animation.duration, speed);

    const pose = compiled.sample(timeRef.current);
    for (const name of JOINT_NAMES) joints[name]?.quaternion.copy(pose.rotations[name]);
    anchorRef.current = placeOnGround(
      pelvis,
      joints as Required<JointRefs>,
      animation.anchor,
      pose.lift,
      anchorRef.current,
    );

    const phase = phaseIndexAt(animation.phases, timeRef.current);
    if (phase !== phaseRef.current) {
      phaseRef.current = phase;
      onPhaseChange(phase);
    }
  });
};
