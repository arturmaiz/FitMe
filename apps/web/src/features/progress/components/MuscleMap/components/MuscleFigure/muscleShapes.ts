import type { Muscle } from '@hayde/domain';

/** An ellipse on the 100 × 200 figure: centre, radii and an optional tilt in degrees. */
type Shape = readonly [cx: number, cy: number, rx: number, ry: number, tilt?: number];

/** Paired shapes are mirrored left and right. Muscles drawn on both views appear in both lists. */
export const FRONT_MUSCLES: Partial<Record<Muscle, readonly Shape[]>> = {
  shoulders: [
    [30, 45, 8, 7],
    [70, 45, 8, 7],
  ],
  chest: [
    [41, 54, 9, 7],
    [59, 54, 9, 7],
  ],
  biceps: [
    [24, 68, 4.5, 10, 8],
    [76, 68, 4.5, 10, -8],
  ],
  forearms: [
    [19, 93, 4, 11, 10],
    [81, 93, 4, 11, -10],
  ],
  core: [[50, 80, 7, 15]],
  obliques: [
    [39.5, 82, 3.5, 11],
    [60.5, 82, 3.5, 11],
  ],
  hip_flexors: [
    [43, 102, 5, 5],
    [57, 102, 5, 5],
  ],
  quads: [
    [40, 130, 7, 20, 4],
    [60, 130, 7, 20, -4],
  ],
  adductors: [
    [47, 124, 2.5, 11],
    [53, 124, 2.5, 11],
  ],
};

export const BACK_MUSCLES: Partial<Record<Muscle, readonly Shape[]>> = {
  shoulders: FRONT_MUSCLES.shoulders ?? [],
  upper_back: [[50, 48, 15, 8]],
  lats: [
    [39, 66, 7, 13, -8],
    [61, 66, 7, 13, 8],
  ],
  triceps: [
    [24, 68, 4.5, 10, 8],
    [76, 68, 4.5, 10, -8],
  ],
  forearms: FRONT_MUSCLES.forearms ?? [],
  lower_back: [[50, 87, 8, 8]],
  glutes: [
    [42, 106, 8, 8],
    [58, 106, 8, 8],
  ],
  hamstrings: [
    [41, 135, 6.5, 18, 3],
    [59, 135, 6.5, 18, -3],
  ],
  calves: [
    [41, 171, 5, 12],
    [59, 171, 5, 12],
  ],
};

/** Limbs of the base silhouette: x1, y1, x2, y2, stroke width. */
export const SILHOUETTE_LIMBS = [
  [30, 46, 20, 96, 11],
  [70, 46, 80, 96, 11],
  [44, 108, 42, 188, 15],
  [56, 108, 58, 188, 15],
] as const;
