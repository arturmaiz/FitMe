import { AnimatePresence } from 'motion/react';
import { useState } from 'react';

import {
  HEALTH_SCREEN_QUESTIONS,
  type HealthScreenAnswers,
  healthScreenAnswersSchema,
  type HealthScreenQuestion,
} from '@hayde/domain';

import { Card } from '@design/primitives/Card';
import type { Profile } from '@features/profile';
import { t, type TranslationKey } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';
import { RedFlagNotice } from './components/RedFlagNotice';
import { YesNoQuestion } from './components/YesNoQuestion';

import type { StepNavigation } from '../../model/onboarding.types';

type Draft = Partial<Record<HealthScreenQuestion, boolean>>;

const initialAnswers = (profile: Profile): Draft => {
  const result = healthScreenAnswersSchema.safeParse(profile.parq_answers);
  return result.success ? result.data : {};
};

interface ScreenStepProps extends StepNavigation {
  profile: Profile;
  /** `null` when there is no consent to store the answers. */
  onFinish: (answers: HealthScreenAnswers | null) => void;
}

export const ScreenStep = ({ profile, onFinish, ...navigation }: ScreenStepProps) => {
  const hasConsent = Boolean(profile.health_consent_at);
  const [answers, setAnswers] = useState<Draft>(() => initialAnswers(profile));
  const parsed = healthScreenAnswersSchema.safeParse(answers);
  const hasRedFlag = Object.values(answers).some(Boolean);

  return (
    <StepLayout
      title={t('onboarding.screen.title')}
      description={t(hasConsent ? 'onboarding.screen.description' : 'onboarding.screen.noConsent')}
      continueLabel={t('onboarding.finish')}
      isContinueDisabled={hasConsent && !parsed.success}
      onContinue={() => {
        if (!hasConsent) onFinish(null);
        else if (parsed.success) onFinish(parsed.data);
      }}
      {...navigation}
    >
      {hasConsent && (
        <Card className="flex flex-col gap-5">
          {HEALTH_SCREEN_QUESTIONS.map((question) => (
            <YesNoQuestion
              key={question}
              name={question}
              question={t(`onboarding.screen.q.${question}` as TranslationKey)}
              value={answers[question]}
              onChange={(value) => {
                setAnswers((current) => ({ ...current, [question]: value }));
              }}
            />
          ))}
        </Card>
      )}
      <div aria-live="polite">
        <AnimatePresence>{hasRedFlag && <RedFlagNotice />}</AnimatePresence>
      </div>
      <p className="text-content-muted text-xs">{t('consent.disclaimer')}</p>
    </StepLayout>
  );
};
