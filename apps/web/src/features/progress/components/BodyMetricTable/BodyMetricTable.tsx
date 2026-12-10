import { Button } from '@design/primitives/Button';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import type { BodyMetric } from '../../api/progress.api';

interface BodyMetricTableProps {
  metrics: readonly BodyMetric[];
  deletingId: string | undefined;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export const BodyMetricTable = ({
  metrics,
  deletingId,
  onEdit,
  onDelete,
}: BodyMetricTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="text-[var(--color-content-secondary)]">
        <tr>
          <th scope="col" className="py-2 pr-4 font-medium">
            {t('progress.date')}
          </th>
          <th scope="col" className="py-2 pr-4 text-right font-medium">
            {t('progress.weightKg')}
          </th>
          <th scope="col" className="py-2 pr-4 text-right font-medium">
            {t('progress.bodyFat')}
          </th>
          <th scope="col" className="py-2 pr-4 font-medium">
            {t('progress.notes')}
          </th>
          <th scope="col" className="py-2">
            <span className="sr-only">{t('common.actions')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {metrics.map((metric) => (
          <tr key={metric.id} className="border-t border-[var(--color-border)]">
            <td className="py-2 pr-4 whitespace-nowrap">{formatDate(metric.measured_on)}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{metric.weight_kg}</td>
            <td className="py-2 pr-4 text-right tabular-nums">{metric.body_fat_pct ?? '—'}</td>
            <td className="py-2 pr-4 text-[var(--color-content-secondary)]">{metric.notes}</td>
            <td className="py-1 text-right whitespace-nowrap">
              <Button
                variant="ghost"
                onClick={() => {
                  onEdit(metric.id);
                }}
              >
                {t('common.edit')}
              </Button>
              <Button
                variant="ghost"
                isLoading={deletingId === metric.id}
                onClick={() => {
                  onDelete(metric.id);
                }}
              >
                {t('common.delete')}
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
