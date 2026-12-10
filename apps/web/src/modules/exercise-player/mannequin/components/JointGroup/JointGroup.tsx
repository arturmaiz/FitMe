import { type ReactNode, type RefObject } from 'react';
import { type Group, MathUtils } from 'three';

import { childrenOf, JOINTS, type JointName, SEGMENTS, type Vec3 } from '../../skeleton';

import type { Palette } from '../../../player/usePalette';

export type JointRefs = Partial<Record<JointName, Group>>;

interface JointGroupProps {
  name: JointName;
  jointsRef: RefObject<JointRefs>;
  highlighted: ReadonlySet<string>;
  palette: Palette;
  attachments: Partial<Record<JointName, ReactNode>>;
}

const toRadians = ([x, y, z]: Vec3): Vec3 => [
  MathUtils.degToRad(x),
  MathUtils.degToRad(y),
  MathUtils.degToRad(z),
];

/** One joint: its body segments, anything attached to it, and its child joints, recursively. */
export const JointGroup = ({
  name,
  jointsRef,
  highlighted,
  palette,
  attachments,
}: JointGroupProps) => (
  <group
    ref={(group) => {
      if (group) jointsRef.current[name] = group;
    }}
    position={JOINTS[name].offset}
  >
    {SEGMENTS.filter((segment) => segment.joint === name).map((segment) => {
      const isHighlighted = highlighted.has(segment.id);
      return (
        <mesh
          key={segment.id}
          position={segment.position}
          rotation={toRadians(segment.rotation ?? [0, 0, 0])}
          scale={segment.scale ?? [1, 1, 1]}
        >
          {segment.length > 0 ? (
            <capsuleGeometry args={[segment.radius, segment.length, 6, 16]} />
          ) : (
            <sphereGeometry args={[segment.radius, 24, 16]} />
          )}
          <meshStandardMaterial
            color={isHighlighted ? palette.highlight : palette.body}
            emissive={isHighlighted ? palette.highlight : palette.body}
            emissiveIntensity={isHighlighted ? 0.35 : 0.05}
            roughness={0.55}
          />
        </mesh>
      );
    })}
    {attachments[name]}
    {childrenOf(name).map((child) => (
      <JointGroup
        key={child}
        name={child}
        jointsRef={jointsRef}
        highlighted={highlighted}
        palette={palette}
        attachments={attachments}
      />
    ))}
  </group>
);
