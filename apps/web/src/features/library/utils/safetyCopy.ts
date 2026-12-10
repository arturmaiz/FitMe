import type { BodyRegion, SafetyReason, SafetyVerdict } from '@hayde/domain';

import { t, tOption } from '@shared/i18n/t';

/** One line per reason, e.g. "Loads your knee: deep knee bending". */
export const reasonText = (reason: SafetyReason): string =>
  reason.kind === 'injury'
    ? t('library.reason.injury', {
        region: tOption('body_region', reason.region).toLocaleLowerCase(),
        tag: tOption('stress_tag', reason.tag).toLocaleLowerCase(),
      })
    : t(`library.reason.${reason.cause}`);

/** De-duplicated reason lines for a verdict. */
export const reasonLines = (verdict: SafetyVerdict): string[] => [
  ...new Set(verdict.reasons.map(reasonText)),
];

/** "knee and shoulder", for "protects your …" copy. */
export const formatRegions = (regions: readonly BodyRegion[]): string =>
  new Intl.ListFormat('en', { type: 'conjunction' }).format(
    regions.map((region) => tOption('body_region', region).toLocaleLowerCase()),
  );
