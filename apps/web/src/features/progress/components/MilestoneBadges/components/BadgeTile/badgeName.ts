import type { MilestoneKind } from '@hayde/domain';

import { t } from '@shared/i18n/t';

export const badgeName = (kind: MilestoneKind, threshold: number): string => {
  switch (kind) {
    case 'sessions':
      return threshold === 1
        ? t('progress.badge.firstWorkout')
        : t('progress.badge.sessions', { n: threshold });
    case 'minutes':
      return t('progress.badge.hours', { n: threshold / 60 });
    case 'streak_weeks':
      return t('progress.badge.streak', { n: threshold });
  }
};
