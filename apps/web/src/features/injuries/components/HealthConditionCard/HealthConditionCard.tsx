import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { t, tOption } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { HealthCondition } from '../../api/injuries.api';

interface HealthConditionCardProps {
  condition: HealthCondition;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const SEVERITY_CLASSES: Record<number, string> = {
  1: 'bg-[var(--color-surface-3)]',
  2: 'bg-[var(--color-warning)] text-black',
  3: 'bg-[var(--color-danger)] text-white',
};

export const HealthConditionCard = ({
  condition,
  isDeleting,
  onEdit,
  onDelete,
}: HealthConditionCardProps) => (
  <Card className={cn('flex flex-col gap-3', !condition.is_active && 'opacity-60')}>
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="font-semibold">
        {tOption('body_region', condition.body_region)}
        {condition.side !== 'both' && ` · ${tOption('side', condition.side)}`}
      </h2>
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-xs font-medium',
          SEVERITY_CLASSES[condition.severity],
        )}
      >
        {tOption('severity', condition.severity)}
      </span>
      {!condition.is_active && (
        <span className="text-xs text-[var(--color-content-muted)]">{t('injuries.inactive')}</span>
      )}
    </div>
    <p className="text-sm text-[var(--color-content-secondary)]">
      {tOption('condition_type', condition.condition_type)}
    </p>
    {condition.notes && <p className="text-sm whitespace-pre-line">{condition.notes}</p>}
    <div className="flex gap-2">
      <Button variant="secondary" onClick={onEdit}>
        {t('common.edit')}
      </Button>
      <Button variant="ghost" isLoading={isDeleting} onClick={onDelete}>
        {t('common.delete')}
      </Button>
    </div>
  </Card>
);
