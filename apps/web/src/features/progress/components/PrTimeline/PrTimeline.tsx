import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { StaggerList } from '@design/transitions/StaggerList';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { formatKg, formatNumber } from '../../utils/progressFormat';

import type { PersonalRecord } from '../../api/progress.api';

interface PrTimelineProps {
  records: readonly PersonalRecord[];
}

/** Personal records, newest first: each day an exercise's estimated 1RM beat every earlier day. */
export const PrTimeline = ({ records }: PrTimelineProps) => (
  <Card className="flex flex-col gap-3">
    <div>
      <h3 className="font-semibold">{t('progress.prs.title')}</h3>
      <p className="text-content-secondary text-sm">{t('progress.prs.description')}</p>
    </div>
    {records.length === 0 ? (
      <p className="text-content-secondary py-6 text-center text-sm">{t('progress.prs.empty')}</p>
    ) : (
      <StaggerList
        label={t('progress.prs.title')}
        className="border-border ml-2 gap-4 border-l pl-5"
      >
        {records.map((record) => (
          <div key={`${record.exercise_key}-${record.day}`} className="relative">
            <span
              aria-hidden
              className="bg-accent ring-surface-1 absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-2"
            />
            <p className="text-content-muted text-xs">{formatDate(record.day)}</p>
            <p className="font-medium">{record.exercise_name}</p>
            <p className="text-content-secondary flex flex-wrap items-center gap-x-2 text-sm">
              <span className="text-content-primary font-semibold">{formatKg(record.e1rm)}</span>
              <span className="text-success inline-flex items-center gap-0.5">
                <Icon name="sparkle" size={14} />
                {t('progress.prs.gain', { n: formatNumber(record.e1rm - record.previous_e1rm) })}
              </span>
              <span>
                {t('progress.set', { weight: formatKg(record.weight_kg), reps: record.reps })}
              </span>
            </p>
          </div>
        ))}
      </StaggerList>
    )}
  </Card>
);
