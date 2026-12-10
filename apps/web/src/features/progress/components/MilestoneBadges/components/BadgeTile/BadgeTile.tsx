import { m } from 'motion/react';

import type { MilestoneKind } from '@hayde/domain';

import { Icon, type IconName } from '@design/icons/Icon';
import { DURATION, SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { formatDate } from '@shared/utils/format/date';

import { badgeName } from './badgeName';

interface BadgeTileProps {
  kind: MilestoneKind;
  threshold: number;
  achievedAt: string | undefined;
  /** Earned since the user last looked: plays the reveal once. */
  isNew: boolean;
  /** For the next badge of its kind, e.g. "3 to go". */
  remaining: string | undefined;
}

const ICONS: Record<MilestoneKind, IconName> = {
  sessions: 'dumbbell',
  minutes: 'pulse',
  streak_weeks: 'flame',
};

/** One badge. New ones flip in with a 3D tilt; locked ones stay flat and muted. */
export const BadgeTile = ({ kind, threshold, achievedAt, isNew, remaining }: BadgeTileProps) => {
  const isEarned = achievedAt !== undefined;
  return (
    <m.div
      initial={isNew ? { opacity: 0, scale: 0.6, rotateY: -70 } : false}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ ...SPRING.bouncy, opacity: { duration: DURATION.base } }}
      style={{ transformPerspective: 600 }}
      className={cn(
        'flex h-full flex-col items-center gap-1.5 rounded-2xl border p-3 text-center',
        isEarned ? 'border-border bg-surface-2' : 'border-border border-dashed opacity-60',
        isNew && 'shadow-glow',
      )}
    >
      <span
        className={cn(
          'flex size-10 items-center justify-center rounded-full',
          isEarned ? 'bg-accent text-on-accent' : 'bg-surface-2 text-content-muted',
        )}
      >
        <Icon name={isEarned ? ICONS[kind] : 'lock'} size={20} />
      </span>
      <p className="text-sm leading-tight font-medium">{badgeName(kind, threshold)}</p>
      <p className="text-content-muted text-xs">
        {isEarned ? formatDate(achievedAt) : (remaining ?? t('progress.badges.locked'))}
      </p>
      {isNew && <p className="text-accent text-xs font-semibold">{t('progress.badges.new')}</p>}
    </m.div>
  );
};
