import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { t, tOption } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { formatDate } from '@shared/utils/format/date';

import type { Goal } from '../../api/goals.api';

interface GoalCardProps {
  goal: Goal;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export const GoalCard = ({ goal, isDeleting, onEdit, onDelete }: GoalCardProps) => (
  <Card className={cn('flex flex-col gap-3', !goal.is_active && 'opacity-60')}>
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="font-semibold">{tOption('primary_goal', goal.primary_goal)}</h2>
      {goal.is_active ? (
        <span className="rounded-full bg-[var(--color-accent)] px-2 py-0.5 text-xs font-medium text-[var(--color-on-accent)]">
          {t('goals.active')}
        </span>
      ) : (
        <span className="text-xs text-[var(--color-content-muted)]">{t('goals.inactive')}</span>
      )}
    </div>
    <p className="text-sm text-[var(--color-content-secondary)]">
      {t('goals.schedule', { days: goal.days_per_week, minutes: goal.minutes_per_session })}
      {goal.target_date && ` · ${t('goals.by', { date: formatDate(goal.target_date) })}`}
    </p>
    <p className="text-sm">
      {goal.preferred_activities.map((activity) => tOption('activity', activity)).join(', ')}
    </p>
    {goal.equipment.length > 0 && (
      <p className="text-xs text-[var(--color-content-muted)]">
        {goal.equipment.map((item) => tOption('equipment', item)).join(' · ')}
      </p>
    )}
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
