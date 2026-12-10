import { useState } from 'react';

import { pickOption, type PrimaryGoal, PRIMARY_GOALS } from '@hayde/domain';

import { type IconName } from '@design/icons/Icon';
import { t, type TranslationKey, tOption } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';
import { GoalOption } from './components/GoalOption';

import type { StepNavigation } from '../../model/onboarding.types';

const GOAL_ICONS: Record<PrimaryGoal, IconName> = {
  muscle_gain: 'dumbbell',
  fat_loss: 'flame',
  endurance: 'pulse',
  flexibility: 'sparkle',
  general_fitness: 'target',
};

interface GoalStepProps extends StepNavigation {
  value: PrimaryGoal | undefined;
  onContinue: (goal: PrimaryGoal) => void;
}

export const GoalStep = ({ value, onContinue, ...navigation }: GoalStepProps) => {
  const [goal, setGoal] = useState(value);

  return (
    <StepLayout
      title={t('onboarding.goal.title')}
      description={t('onboarding.goal.description')}
      isContinueDisabled={!goal}
      onContinue={() => {
        if (goal) onContinue(goal);
      }}
      {...navigation}
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t('onboarding.goal.title')}</legend>
        {PRIMARY_GOALS.map((option) => (
          <GoalOption
            key={option}
            name="primary_goal"
            value={option}
            label={tOption('primary_goal', option)}
            hint={t(`onboarding.goal.hint.${option}` as TranslationKey)}
            icon={GOAL_ICONS[option]}
            isSelected={goal === option}
            onSelect={(selected) => {
              setGoal(pickOption(PRIMARY_GOALS, selected) ?? undefined);
            }}
          />
        ))}
      </fieldset>
    </StepLayout>
  );
};
