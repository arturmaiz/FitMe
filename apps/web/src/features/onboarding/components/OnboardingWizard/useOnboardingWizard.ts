import { useState } from 'react';
import { useNavigate } from 'react-router';

import {
  type HealthScreenAnswers,
  ONBOARDING_STEPS,
  type OnboardingBodyInput,
  type OnboardingDraft,
  parseOnboardingDraft,
} from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { useBuildPlan } from '@features/plan';
import type { Profile } from '@features/profile';
import { t } from '@shared/i18n/t';

import {
  useCompleteOnboarding,
  useSaveHealthScreen,
  useSaveOnboardingProgress,
} from '../../api/onboarding.queries';
import { goalFromDraft } from '../../utils/goalFromDraft';

const LAST_STEP = ONBOARDING_STEPS.length - 1;
const clampStep = (step: number) => Math.min(Math.max(step, 0), LAST_STEP);

/** Wizard position, the draft answers and the saves that happen between steps. */
export const useOnboardingWizard = (profile: Profile) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(() => clampStep(profile.onboarding_step));
  const [direction, setDirection] = useState(1);
  const [draft, setDraft] = useState(() => parseOnboardingDraft(profile.onboarding_draft));
  const progress = useSaveOnboardingProgress();
  const healthScreen = useSaveHealthScreen();
  const complete = useCompleteOnboarding();
  const plan = useBuildPlan();

  const goTo = (next: number) => {
    progress.reset();
    healthScreen.reset();
    complete.reset();
    setDirection(next > step ? 1 : -1);
    setStep(clampStep(next));
    window.scrollTo({ top: 0 });
  };

  /** Saves the finished step (draft and/or body fields) with the new position, then moves on. */
  const saveAndContinue = (changes: { draft?: OnboardingDraft; body?: OnboardingBodyInput }) => {
    const nextDraft = { ...draft, ...changes.draft };
    progress.mutate(
      {
        id: profile.id,
        step: step + 1,
        ...(changes.draft ? { draft: nextDraft } : {}),
        ...(changes.body ? { body: changes.body } : {}),
      },
      {
        onSuccess: () => {
          setDraft(nextDraft);
          goTo(step + 1);
        },
      },
    );
  };

  const finish = async (answers: HealthScreenAnswers | null) => {
    const goal = goalFromDraft(draft);
    if (!goal) {
      // An older draft can miss an answer; send the user back to the first step to fill it in.
      toast.error(t('onboarding.incomplete'));
      goTo(0);
      return;
    }
    try {
      if (answers) await healthScreen.mutateAsync({ id: profile.id, answers });
      await complete.mutateAsync(goal);
      toast.success(t('onboarding.done'));
      // Straight into the "building your plan" loader; if it cannot start, the plan page offers a retry.
      if (!(await plan.build('onboarding', { replace: true }))) {
        await navigate('/plan', { replace: true });
      }
    } catch {
      // The failed mutation's error is shown in the step.
    }
  };

  return {
    step,
    stepName: ONBOARDING_STEPS[step] ?? 'goal',
    stepCount: ONBOARDING_STEPS.length,
    direction,
    draft,
    onBack:
      step > 0
        ? () => {
            goTo(step - 1);
          }
        : undefined,
    saveAndContinue,
    finish,
    isSaving: progress.isPending || healthScreen.isPending || complete.isPending || plan.isStarting,
    error: progress.error ?? healthScreen.error ?? complete.error,
  };
};
