import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { cameraPlacement } from '../../../cameraPresets';

import type { CameraPreset, ExerciseAnimation } from '../../../../engine/types';

interface CameraRigProps {
  preset: CameraPreset;
  framing: ExerciseAnimation['framing'];
}

/** Orbit and zoom around the figure; choosing a preset jumps back to that view. */
export const CameraRig = ({ preset, framing }: CameraRigProps) => {
  const camera = useThree((state) => state.camera);
  const domElement = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const controls = new OrbitControls(camera, domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    const onChange = () => {
      invalidate();
    };
    controls.addEventListener('change', onChange);
    controlsRef.current = controls;
    return () => {
      controls.removeEventListener('change', onChange);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, domElement, invalidate]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const { position, target } = cameraPlacement(preset, framing);
    camera.position.copy(position);
    controls.target.copy(target);
    controls.update();
    invalidate();
  }, [camera, preset, framing, invalidate]);

  useFrame(() => {
    // Damping only settles if update() runs every rendered frame.
    controlsRef.current?.update();
  });

  return null;
};
