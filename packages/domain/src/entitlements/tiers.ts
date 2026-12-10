/**
 * Subscription tiers. The full feature matrix (`features.ts`) arrives with billing
 * in Phase 9; the tier list lives here from day one so every layer shares it.
 */
export const TIERS = ['free', 'premium'] as const;

export type Tier = (typeof TIERS)[number];

export const isTier = (value: unknown): value is Tier =>
  typeof value === 'string' && (TIERS as readonly string[]).includes(value);
