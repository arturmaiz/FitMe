import en from './en.json';

export type TranslationKey = keyof typeof en;

const MESSAGES: Record<TranslationKey, string> = en;

/**
 * Looks up a UI string and fills `{name}` placeholders. English only for now; every user-facing
 * string goes through here so adding locales later only means adding JSON files.
 */
export const t = (key: TranslationKey, params?: Record<string, string | number>): string => {
  const template = MESSAGES[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
};

/** Label of a domain option, e.g. `tOption('body_region', 'lower_back')` → "Lower back". */
export const tOption = (group: string, value: string | number): string =>
  t(`option.${group}.${String(value)}` as TranslationKey);
