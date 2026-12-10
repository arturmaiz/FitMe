import { type Color } from 'three';

/** A yoga mat on the floor, running front to back (along Z). */
export const Mat = ({ color }: { color: Color }) => (
  <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[0.66, 1.9]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>
);
