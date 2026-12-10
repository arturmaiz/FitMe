import { useState } from 'react';

import { ACTIVITIES, type Activity } from '@hayde/domain';

import { Chip } from '@design/primitives/Chip';
import { activityColor } from '@design/tokens';
import { t, tOption } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';

import type { StepNavigation } from '../../model/onboarding.types';

interface ActivitiesStepProps extends StepNavigation {
  value: readonly Activity[] | undefined;
  onContinue: (activities: Activity[]) => void;
}

export const ActivitiesStep = ({ value, onContinue, ...navigation }: ActivitiesStepProps) => {
  const [selected, setSelected] = useState<Activity[]>(() => [...(value ?? [])]);

  return (
    <StepLayout
      title={t('onboarding.activities.title')}
      description={t('onboarding.activities.description')}
      isContinueDisabled={selected.length === 0}
      onContinue={() => {
        onContinue(selected);
      }}
      {...navigation}
    >
      <fieldset>
        <legend className="sr-only">{t('onboarding.activities.title')}</legend>
        <div className="flex flex-wrap gap-2.5">
          {ACTIVITIES.map((activity) => (
            <Chip
              key={activity}
              tone={activityColor(activity)}
              isSelected={selected.includes(activity)}
              onToggle={(isSelected) => {
                setSelected((current) =>
                  isSelected ? [...current, activity] : current.filter((a) => a !== activity),
                );
              }}
            >
              {tOption('activity', activity)}
            </Chip>
          ))}
        </div>
      </fieldset>
      <p className="text-content-muted text-sm">{t('onboarding.activities.hint')}</p>
    </StepLayout>
  );
};
