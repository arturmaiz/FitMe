/** Shared look of text inputs, selects and text areas. */
export const CONTROL_CLASSES =
  'w-full min-h-11 rounded-xl border border-border bg-surface-1 px-3 text-sm text-content-primary ' +
  'placeholder:text-content-muted transition-[border-color,box-shadow] duration-(--duration-quick) ' +
  'focus:border-accent focus:shadow-[0_0_0_3px_oklch(from_var(--color-accent)_l_c_h/0.2)] focus:outline-none ' +
  'aria-[invalid=true]:border-danger';

export const describedBy = (id: string, error?: string, hint?: string): string | undefined => {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
};
