import { tOption } from './t';

/** "knee, wrist and shoulder" from stored region values, for "protects your …" copy. */
export const formatRegions = (regions: readonly string[]): string =>
  new Intl.ListFormat('en', { type: 'conjunction' }).format(
    regions.map((region) => tOption('body_region', region).toLocaleLowerCase()),
  );
