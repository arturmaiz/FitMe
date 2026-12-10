import { type GoalInput, goalInputSchema, type OnboardingDraft } from '@hayde/domain';

/** The finished draft as a goal, or null while a required answer is still missing. */
export const goalFromDraft = (draft: OnboardingDraft): GoalInput | null => {
  const result = goalInputSchema.safeParse({ ...draft, target_date: null, is_active: true });
  return result.success ? result.data : null;
};
