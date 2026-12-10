import { type ReactNode } from 'react';

import { Dumbbell } from './Dumbbell';

import type { PropKind } from '../engine/types';
import type { JointName } from '../mannequin/skeleton';
import type { Palette } from '../player/usePalette';

const HALF_TURN = Math.PI / 2;

/** Props held in the hands, keyed by the joint they hang from. The mat is placed by the scene. */
export const propAttachments = (
  props: readonly PropKind[],
  palette: Palette,
): Partial<Record<JointName, ReactNode>> => {
  if (props.includes('goblet')) {
    // One dumbbell held upright against the chest, cupped by the left hand.
    return { wrist_l: <Dumbbell color={palette.prop} position={[-0.09, -0.06, 0.03]} /> };
  }
  if (props.includes('dumbbells')) {
    const inHand = (
      <Dumbbell color={palette.prop} position={[0, -0.06, 0]} rotation={[HALF_TURN, 0, 0]} />
    );
    return { wrist_l: inHand, wrist_r: inHand };
  }
  return {};
};
