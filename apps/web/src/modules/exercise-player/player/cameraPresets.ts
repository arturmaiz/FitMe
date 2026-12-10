import { Vector3 } from 'three';

import type { CameraPreset, ExerciseAnimation } from '../engine/types';

const DIRECTIONS: Readonly<Record<CameraPreset, Vector3>> = {
  front: new Vector3(0, 0.18, 1).normalize(),
  // From the figure's left, so floor exercises (lying along Z) are seen full length.
  side: new Vector3(1, 0.18, 0).normalize(),
  diagonal: new Vector3(0.72, 0.32, 0.72).normalize(),
};

const FRAMING: Readonly<
  Record<ExerciseAnimation['framing'], { target: Vector3; distance: number }>
> = {
  standing: { target: new Vector3(0, 0.88, 0), distance: 3.7 },
  floor: { target: new Vector3(0, 0.32, 0), distance: 3.1 },
};

export const cameraPlacement = (
  preset: CameraPreset,
  framing: ExerciseAnimation['framing'],
): { position: Vector3; target: Vector3 } => {
  const { target, distance } = FRAMING[framing];
  return {
    position: DIRECTIONS[preset].clone().multiplyScalar(distance).add(target),
    target: target.clone(),
  };
};
