import type {
  GoalInput,
  HealthScreenAnswers,
  OnboardingBodyInput,
  OnboardingDraft,
} from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

type Profile = TableRow<'profiles'>;

interface ProgressInput {
  id: string;
  step: number;
  draft?: OnboardingDraft;
  body?: OnboardingBodyInput;
}

/** Saves the wizard position, plus the answers of the step just finished. */
export const saveOnboardingProgress = async ({
  id,
  step,
  draft,
  body,
}: ProgressInput): Promise<Profile> =>
  unwrap(
    await supabase
      .from('profiles')
      .update({
        onboarding_step: step,
        ...(draft ? { onboarding_draft: draft } : {}),
        ...body,
      })
      .eq('id', id)
      .select('*')
      .single(),
  );

/** Stores the health screen. The database refuses it unless health consent was given. */
export const saveHealthScreen = async ({
  id,
  answers,
}: {
  id: string;
  answers: HealthScreenAnswers;
}): Promise<Profile> =>
  unwrap(
    await supabase
      .from('profiles')
      .update({ parq_answers: answers, parq_completed_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single(),
  );

/** Turns the draft into the active goal and marks onboarding as done, in one transaction. */
export const completeOnboarding = async (goal: GoalInput): Promise<string> =>
  unwrap(await supabase.rpc('complete_onboarding', { goal }));
