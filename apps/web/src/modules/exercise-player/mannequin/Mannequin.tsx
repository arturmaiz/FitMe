import { type ReactNode, type RefObject } from 'react';

import { JointGroup, type JointRefs } from './components/JointGroup';

import type { Palette } from '../player/usePalette';
import type { JointName } from './skeleton';

interface MannequinProps {
  jointsRef: RefObject<JointRefs>;
  highlighted: ReadonlySet<string>;
  palette: Palette;
  attachments?: Partial<Record<JointName, ReactNode>>;
}

/**
 * A stylized, gender-neutral figure of capsules and spheres. Joint groups are exposed through
 * `jointsRef` so the animator can rotate them every frame without React re-renders.
 */
export const Mannequin = ({
  jointsRef,
  highlighted,
  palette,
  attachments = {},
}: MannequinProps) => (
  <JointGroup
    name="pelvis"
    jointsRef={jointsRef}
    highlighted={highlighted}
    palette={palette}
    attachments={attachments}
  />
);
