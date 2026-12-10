/** Native confirmation for destructive actions. Replaced by the design-system Dialog in Phase 2. */
export const confirmAction = (message: string): boolean => window.confirm(message);
