import { useState } from 'react';

import { DEFAULT_WATER_GOAL_ML } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { PageHeader } from '@design/primitives/PageHeader';
import { Tabs } from '@design/primitives/Tabs';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { todayIsoDate } from '@shared/utils/format/date';

import { useNutritionSettings } from '../../api/nutrition.queries';
import { DayStrip } from '../../components/DayStrip';
import { NutritionDay } from '../../components/NutritionDay';
import { NutritionDisclaimer } from '../../components/NutritionDisclaimer';
import { NutritionIntro } from '../../components/NutritionIntro';
import { NutritionSettingsSheet } from '../../components/NutritionSettingsSheet';
import { PremiumNote } from '../../components/PremiumNote';
import { WeekView } from '../../components/WeekView';
import { useFoodLogSync } from '../../hooks/useFoodLogSync';
import { useNutritionTargets } from '../../hooks/useNutritionTargets';

type View = 'day' | 'week';

/**
 * Nutrition: opt-in. Off, it explains itself and offers the switch. On, it is a day logbook
 * (ring, macros, meals, water) with a weekly view for premium users.
 */
export const NutritionPage = () => {
  const settings = useNutritionSettings();
  const [today] = useState(todayIsoDate);
  const [day, setDay] = useState(today);
  const [view, setView] = useState<View>('day');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const targets = useNutritionTargets(day);
  useFoodLogSync();

  if (settings.isPending) return <SkeletonCardList label={t('common.loading')} />;
  if (settings.error) {
    return <ErrorState title={t('common.loadFailed')} description={errorMessage(settings.error)} />;
  }
  if (!settings.data?.is_enabled) return <NutritionIntro />;

  const isNumbersHidden = settings.data.hide_numbers;

  return (
    <>
      <PageHeader
        title={t('nutrition.title')}
        action={
          <Button
            variant="ghost"
            className="size-11 px-0"
            aria-label={t('nutrition.settings')}
            onClick={() => {
              setIsSettingsOpen(true);
            }}
          >
            <Icon name="settings" />
          </Button>
        }
      />
      <div className="flex flex-col gap-6">
        <Tabs
          label={t('nutrition.view')}
          items={[
            { value: 'day', label: t('nutrition.viewDay') },
            { value: 'week', label: t('nutrition.viewWeek') },
          ]}
          value={view}
          onValueChange={setView}
        />
        {view === 'day' ? (
          <>
            <DayStrip day={day} today={today} onChange={setDay} />
            <NutritionDay
              key={day}
              day={day}
              targets={targets.targets}
              waterGoalMl={
                settings.data.water_goal_ml ?? targets.base?.waterMl ?? DEFAULT_WATER_GOAL_ML
              }
              isNumbersHidden={isNumbersHidden}
              isPremium={targets.isPremium}
              isTrainingBoost={targets.isShifted && targets.isTrainingDay}
            />
          </>
        ) : targets.isPremium ? (
          <WeekView targetFor={targets.targetFor} isNumbersHidden={isNumbersHidden} />
        ) : (
          <PremiumNote />
        )}
        <NutritionDisclaimer />
      </div>
      <NutritionSettingsSheet
        isOpen={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={settings.data}
        targets={targets.base}
        isPremium={targets.isPremium}
      />
    </>
  );
};
