import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { NumberTicker } from '@design/primitives/NumberTicker';
import { t } from '@shared/i18n/t';

import { formatDuration, tCount } from '../../utils/progressFormat';

import type { ProgressSummary } from '../../api/progress.api';

interface HeroStatsProps {
  summary: ProgressSummary;
}

/** The page's one hero figure (the weekly streak) and two supporting stat tiles. */
export const HeroStats = ({ summary }: HeroStatsProps) => (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    <Card className="col-span-2 flex flex-col gap-2 sm:col-span-1">
      <p className="text-content-secondary flex items-center gap-1.5 text-sm">
        <Icon
          name="flame"
          size={16}
          className={summary.current_streak_weeks > 0 ? 'text-warning' : undefined}
        />
        {t('progress.hero.streak')}
      </p>
      <p className="type-figure text-3xl">
        <NumberTicker
          value={summary.current_streak_weeks}
          className="[font-variant-numeric:normal]"
        />
        <span className="text-content-secondary ml-2 text-lg font-medium">
          {tCount('progress.hero.weeks', summary.current_streak_weeks)}
        </span>
      </p>
      <p className="text-content-secondary text-sm">
        {summary.current_streak_weeks > 0
          ? tCount('progress.hero.best', summary.best_streak_weeks)
          : t('progress.hero.startStreak')}
      </p>
    </Card>
    <Card className="flex flex-col gap-1">
      <p className="text-content-secondary text-sm">{t('progress.hero.thisMonth')}</p>
      <p className="text-2xl font-semibold">
        {tCount('progress.hero.sessions', summary.sessions_this_month)}
      </p>
      <p className="text-content-muted text-sm">{formatDuration(summary.minutes_this_month)}</p>
    </Card>
    <Card className="flex flex-col gap-1">
      <p className="text-content-secondary text-sm">{t('progress.hero.allTime')}</p>
      <p className="text-2xl font-semibold">{formatDuration(summary.total_minutes)}</p>
      <p className="text-content-muted text-sm">
        {tCount('progress.hero.sessions', summary.total_sessions)}
      </p>
    </Card>
  </div>
);
