/**
 * Estimated one-rep max (Epley): `weight × (1 + reps / 30)`. Sets above `E1RM_MAX_REPS` estimate
 * poorly, so they count as no estimate. The progress RPCs in Postgres use the same formula and
 * limit (`progress_strength`, `progress_prs`); keep them in sync.
 */
export const E1RM_MAX_REPS = 12;

export const estimateOneRepMax = (weightKg: number, reps: number): number | null => {
  if (!(weightKg > 0) || !Number.isInteger(reps) || reps < 1 || reps > E1RM_MAX_REPS) return null;
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
};
