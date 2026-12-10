/** Shared look of text inputs, selects and text areas. */
export const CONTROL_CLASSES =
  'w-full min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-1)] px-3 text-sm ' +
  'text-[var(--color-content-primary)] placeholder:text-[var(--color-content-muted)] ' +
  'focus:border-[var(--color-accent)] focus:outline-none aria-[invalid=true]:border-[var(--color-danger)]';

export const describedBy = (id: string, error?: string, hint?: string): string | undefined => {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
};
