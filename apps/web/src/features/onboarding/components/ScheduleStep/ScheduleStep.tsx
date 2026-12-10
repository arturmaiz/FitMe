import { useState } from 'react';

import {
  EQUIPMENT,
  type Equipment,
  MINUTES_PER_SESSION_OPTIONS,
  type OnboardingDraft,
} from '@hayde/domain';

import { Chip } from '@design/primitives/Chip';
import { t, tOption } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';
import { ChoiceGroup } from './components/ChoiceGroup';

import type { StepNavigation } from '../../model/onboarding.types';

type Schedule = Required<Pick<OnboardingDraft, 'days_per_week' | 'minutes_per_session'>> & {
  equipment: Equipment[];
};

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** "No equipment" and real equipment exclude each other. */
const toggleEquipment = (current: Equipment[], item: Equipment, isSelected: boolean) => {
  if (!isSelected) return current.filter((e) => e !== item);
  if (item === 'none') return ['none' as const];
  return [...current.filter((e) => e !== 'none'), item];
};

interface ScheduleStepProps extends StepNavigation {
  value: OnboardingDraft;
  onContinue: (schedule: Schedule) => void;
}

export const ScheduleStep = ({ value, onContinue, ...navigation }: ScheduleStepProps) => {
  const [days, setDays] = useState(value.days_per_week ?? 3);
  const [minutes, setMinutes] = useState(value.minutes_per_session ?? 45);
  const [equipment, setEquipment] = useState<Equipment[]>(() => [...(value.equipment ?? [])]);

  return (
    <StepLayout
      title={t('onboarding.schedule.title')}
      description={t('onboarding.schedule.description')}
      onContinue={() => {
        onContinue({
          days_per_week: days,
          minutes_per_session: minutes,
          equipment: equipment.length > 0 ? equipment : ['none'],
        });
      }}
      {...navigation}
    >
      <ChoiceGroup legend={t('goals.daysPerWeek')}>
        {DAYS.map((day) => (
          <Chip
            key={day}
            className="min-w-11 justify-center px-0"
            aria-label={t('onboarding.schedule.days', { n: day })}
            isSelected={days === day}
            onToggle={() => {
              setDays(day);
            }}
          >
            {day}
          </Chip>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend={t('goals.minutesPerSession')}>
        {MINUTES_PER_SESSION_OPTIONS.map((option) => (
          <Chip
            key={option}
            isSelected={minutes === option}
            onToggle={() => {
              setMinutes(option);
            }}
          >
            {t('onboarding.schedule.minutes', { n: option })}
          </Chip>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend={t('goals.equipment')}>
        {EQUIPMENT.map((item) => (
          <Chip
            key={item}
            isSelected={equipment.includes(item)}
            onToggle={(isSelected) => {
              setEquipment((current) => toggleEquipment(current, item, isSelected));
            }}
          >
            {tOption('equipment', item)}
          </Chip>
        ))}
      </ChoiceGroup>
    </StepLayout>
  );
};
