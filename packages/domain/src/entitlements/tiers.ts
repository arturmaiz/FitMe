/**
 * Subscription tiers. What each tier unlocks is in `features.ts`; billing (Phase 9) is what
 * moves a user between them.
 */
export const TIERS = ['free', 'premium'] as const;

export type Tier = (typeof TIERS)[number];

export const isTier = (value: unknown): value is Tier =>
  typeof value === 'string' && (TIERS as readonly string[]).includes(value);
