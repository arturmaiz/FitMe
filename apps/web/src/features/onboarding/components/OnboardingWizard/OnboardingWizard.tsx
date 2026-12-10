import { AnimatePresence, m } from 'motion/react';

import { LogoMark } from '@design/icons/LogoMark';
import { slide } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { Stepper } from '@design/primitives/Stepper';
import { useSignOut } from '@features/auth';
import type { Profile } from '@features/profile';
import { t } from '@shared/i18n/t';

import { ActivitiesStep } from '../ActivitiesStep';
import { BodyStep } from '../BodyStep';
import { GoalStep } from '../GoalStep';
import { InjuriesStep } from '../InjuriesStep';
import { ScheduleStep } from '../ScheduleStep';
import { ScreenStep } from '../ScreenStep';
import { useOnboardingWizard } from './useOnboardingWizard';

interface OnboardingWizardProps {
  profile: Profile;
}

/** One decision per screen. Steps slide in the direction of travel. */
export const OnboardingWizard = ({ profile }: OnboardingWizardProps) => {
  const wizard = useOnboardingWizard(profile);
  const signOut = useSignOut();
  const navigation = { onBack: wizard.onBack, isSaving: wizard.isSaving, error: wizard.error };
  const stepOf = t('onboarding.stepOf', { current: wizard.step + 1, total: wizard.stepCount });

  const renderStep = () => {
    switch (wizard.stepName) {
      case 'goal':
        return (
          <GoalStep
            value={wizard.draft.primary_goal}
            onContinue={(primary_goal) => {
              wizard.saveAndContinue({ draft: { primary_goal } });
            }}
            {...navigation}
          />
        );
      case 'activities':
        return (
          <ActivitiesStep
            value={wizard.draft.preferred_activities}
            onContinue={(preferred_activities) => {
              wizard.saveAndContinue({ draft: { preferred_activities } });
            }}
            {...navigation}
          />
        );
      case 'schedule':
        return (
          <ScheduleStep
            value={wizard.draft}
            onContinue={(schedule) => {
              wizard.saveAndContinue({ draft: schedule });
            }}
            {...navigation}
          />
        );
      case 'body':
        return (
          <BodyStep
            profile={profile}
            onContinue={(body) => {
              wizard.saveAndContinue({ body });
            }}
            {...navigation}
          />
        );
      case 'injuries':
        return (
          <InjuriesStep
            profile={profile}
            onContinue={() => {
              wizard.saveAndContinue({});
            }}
            {...navigation}
          />
        );
      case 'screen':
        return (
          <ScreenStep
            profile={profile}
            onFinish={(answers) => {
              void wizard.finish(answers);
            }}
            {...navigation}
          />
        );
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-[env(safe-area-inset-top)] sm:px-6">
      <header className="flex flex-col gap-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <LogoMark size={28} />
            {t('app.name')}
          </p>
          <Button
            variant="ghost"
            size="sm"
            isLoading={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            {t('auth.signOut')}
          </Button>
        </div>
        <Stepper count={wizard.stepCount} current={wizard.step} label={stepOf} />
        <p className="text-content-muted text-sm tabular-nums">{stepOf}</p>
      </header>

      <main className="flex flex-1 flex-col pt-2">
        <AnimatePresence mode="wait" initial={false} custom={wizard.direction}>
          <m.div
            key={wizard.stepName}
            custom={wizard.direction}
            variants={slide}
            initial="initial"
            animate="enter"
            exit="exit"
            className="flex flex-1 flex-col"
          >
            {renderStep()}
          </m.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
