import { type Color } from 'three';

import type { Vec3 } from '../mannequin/skeleton';

interface DumbbellProps {
  color: Color;
  position?: Vec3;
  /** Radians. The handle runs along the local Y axis. */
  rotation?: Vec3;
}

/** A hex dumbbell: a handle and two heads. */
export const Dumbbell = ({ color, position = [0, 0, 0], rotation = [0, 0, 0] }: DumbbellProps) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <cylinderGeometry args={[0.014, 0.014, 0.16, 10]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
    </mesh>
    {[-0.095, 0.095].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.05, 6]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
    ))}
  </group>
);
