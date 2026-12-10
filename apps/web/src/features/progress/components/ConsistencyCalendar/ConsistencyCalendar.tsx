import { CalendarHeatmap } from '@design/charts/CalendarHeatmap';
import { ChartCard } from '@design/charts/ChartCard';
import { ChartTable } from '@design/charts/ChartTable';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { buildCalendar, totalsByDay } from '../../utils/calendarCells';
import { formatMin, tCount } from '../../utils/progressFormat';

import type { DailyTotal } from '../../api/progress.api';

interface ConsistencyCalendarProps {
  rows: readonly DailyTotal[];
  start: string;
  end: string;
  isRefreshing: boolean;
}

/** Which days you trained over the range, shaded by minutes. */
export const ConsistencyCalendar = ({
  rows,
  start,
  end,
  isRefreshing,
}: ConsistencyCalendarProps) => {
  const days = totalsByDay(rows);
  const { weeks, monthLabels } = buildCalendar(days, start, end);
  const active = [...days.values()].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ChartCard
      title={t('progress.calendar.title')}
      description={tCount('progress.calendar.description', active.length)}
      showTableLabel={t('progress.showTable')}
      showChartLabel={t('progress.showChart')}
      isRefreshing={isRefreshing}
      table={
        <ChartTable
          caption={t('progress.calendar.title')}
          columns={[t('progress.col.date'), t('progress.col.sessions'), t('progress.col.minutes')]}
          rows={active.map((day) => [
            formatDate(day.date),
            String(day.sessions),
            formatMin(day.minutes),
          ])}
        />
      }
    >
      <CalendarHeatmap
        label={tCount('progress.calendar.label', active.length)}
        weeks={weeks}
        monthLabels={monthLabels}
        lessLabel={t('progress.less')}
        moreLabel={t('progress.more')}
      />
    </ChartCard>
  );
};
