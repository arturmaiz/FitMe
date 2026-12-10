/** Navigation and save state every wizard step receives from the wizard. */
export interface StepNavigation {
  /** Missing on the first step. */
  onBack?: (() => void) | undefined;
  isSaving: boolean;
  error: unknown;
}
