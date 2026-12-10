import type { BodyRegion, BodySide } from '@hayde/domain';

/** Figure coordinates use a 200 × 400 viewBox. */
export const FIGURE_WIDTH = 200;
export const FIGURE_HEIGHT = 400;

export interface BodySpot {
  region: BodyRegion;
  side: BodySide;
  x: number;
  y: number;
}

/*
 * The figure faces the user, as in a mirror held by a clinician: the person's left side appears on
 * the viewer's right. Centre regions use side "both".
 */
export const BODY_SPOTS: readonly BodySpot[] = [
  { region: 'neck', side: 'both', x: 100, y: 66 },
  { region: 'shoulder', side: 'right', x: 62, y: 90 },
  { region: 'shoulder', side: 'left', x: 138, y: 90 },
  { region: 'elbow', side: 'right', x: 50, y: 158 },
  { region: 'elbow', side: 'left', x: 150, y: 158 },
  { region: 'lower_back', side: 'both', x: 100, y: 172 },
  { region: 'wrist', side: 'right', x: 43, y: 222 },
  { region: 'wrist', side: 'left', x: 157, y: 222 },
  { region: 'hip', side: 'right', x: 80, y: 212 },
  { region: 'hip', side: 'left', x: 120, y: 212 },
  { region: 'knee', side: 'right', x: 80, y: 300 },
  { region: 'knee', side: 'left', x: 120, y: 300 },
  { region: 'ankle', side: 'right', x: 80, y: 368 },
  { region: 'ankle', side: 'left', x: 120, y: 368 },
];

/** Capsule limbs: [x1, y1, x2, y2, thickness]. */
export const FIGURE_LIMBS: readonly (readonly [number, number, number, number, number])[] = [
  [100, 58, 100, 76, 16],
  [64, 92, 50, 158, 18],
  [136, 92, 150, 158, 18],
  [50, 158, 43, 222, 15],
  [150, 158, 157, 222, 15],
  [84, 222, 80, 300, 24],
  [116, 222, 120, 300, 24],
  [80, 300, 80, 370, 19],
  [120, 300, 120, 370, 19],
  [80, 372, 72, 388, 12],
  [120, 372, 128, 388, 12],
];
