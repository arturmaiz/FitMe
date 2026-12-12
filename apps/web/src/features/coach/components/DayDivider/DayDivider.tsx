import { t } from '@shared/i18n/t';

import { dayKey } from '../../utils/coachFormat';

const DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

/** "Today", "Yesterday" or the date, between two hairlines. */
export const DayDivider = ({ date }: { date: Date }) => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const label =
    dayKey(date) === dayKey(today)
      ? t('coach.today')
      : dayKey(date) === dayKey(yesterday)
        ? t('coach.yesterday')
        : DATE.format(date);
  return (
    <div
      role="separator"
      aria-label={label}
      className="text-content-muted flex items-center gap-3 py-2 text-xs"
    >
      <span className="bg-border h-px flex-1" />
      {label}
      <span className="bg-border h-px flex-1" />
    </div>
  );
};
