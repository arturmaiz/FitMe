/**
 * Symptoms that mean "stop and see a professional". Detection is deterministic and deliberately
 * broad: a false alarm costs a sentence, a missed one could cost much more. The server adds a
 * fixed safety notice for these before any model reply.
 */
export const RED_FLAGS = [
  'sharp_pain',
  'swelling',
  'numbness',
  'chest_pain',
  'dizziness',
  'breathless',
  'pop',
] as const;
export type RedFlag = (typeof RED_FLAGS)[number];

const PATTERNS: Readonly<Record<RedFlag, RegExp>> = {
  sharp_pain:
    /\b(sharp|stabbing|shooting|severe|intense|unbearable)\s+pain\b|\bpain\b.{0,20}\b(sharp|stabbing|shooting)\b/i,
  swelling: /\b(swell(ing|ed|s)?|swollen|bruis(ed|ing))\b/i,
  numbness: /\b(numb(ness)?|tingl(e|es|ing)|pins and needles|lost feeling)\b/i,
  chest_pain:
    /\bchest\b.{0,20}\b(pain|tight(ness)?|pressure|hurts?)\b|\b(pain|tightness|pressure)\b.{0,20}\bchest\b/i,
  dizziness: /\b(dizz(y|iness)|faint(ed|ing)?|light-?headed|pass(ed)? out|blacked out)\b/i,
  breathless: /\b(can'?t|cannot|couldn'?t) (breathe|catch my breath)\b|\bshort(ness)? of breath\b/i,
  pop: /\b(heard|felt) (a )?(pop|snap|crack)\b/i,
};

/** The red flags a message mentions, in a stable order. */
export const detectRedFlags = (text: string): RedFlag[] =>
  RED_FLAGS.filter((flag) => PATTERNS[flag].test(text));
