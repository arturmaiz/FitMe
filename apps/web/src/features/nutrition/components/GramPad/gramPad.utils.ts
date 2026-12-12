import { MAX_ENTRY_GRAMS } from '@hayde/domain';

export type PadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

export const PAD_KEYS: readonly PadKey[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '.',
  '0',
  'back',
];

/**
 * Applies a key press to the typed amount. One decimal at most, no leading zeros, and nothing
 * above the largest single entry.
 */
export const pressKey = (text: string, key: PadKey): string => {
  if (key === 'back') return text.slice(0, -1);
  if (key === '.') return text.includes('.') ? text : `${text === '' ? '0' : text}.`;
  const [, decimals] = text.split('.');
  if (decimals !== undefined && decimals.length >= 1) return text;
  const next = text === '0' ? key : `${text}${key}`;
  return Number(next) > MAX_ENTRY_GRAMS ? text : next;
};

export const isPadKey = (key: string): key is PadKey =>
  (PAD_KEYS as readonly string[]).includes(key);

/** One-tap amounts: the serving, the last amount used and a few round numbers. */
export const quickAmounts = (servingG: number | null, lastGrams?: number): number[] =>
  [...new Set([servingG, lastGrams, 50, 100, 150, 200].filter((value) => value != null))]
    .filter((value): value is number => typeof value === 'number' && value > 0)
    .slice(0, 5);
