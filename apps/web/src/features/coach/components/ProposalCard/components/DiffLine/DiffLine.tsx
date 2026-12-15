import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { staggerItem } from '@design/motion';
import { weekdayName } from '@features/plan';
import { t } from '@shared/i18n/t';

import { exerciseName, formatSnapshot } from '../../../../utils/coachFormat';

import type { PlanChangeDiff } from '../../../../model/coach.types';

/** One change as a before line (muted) and an after line (accent), like a marked-up chart. */
export const DiffLine = ({ diff }: { diff: PlanChangeDiff }) => {
  const isMove = diff.before_day !== diff.after_day;
  return (
    <m.li variants={staggerItem} className="border-border flex flex-col gap-1.5 border-t py-3">
      {isMove ? (
        <>
          <p className="type-title text-base">{diff.session_title}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-content-secondary">
              <span className="sr-only">{t('coach.diff.before')} </span>
              {weekdayName(diff.before_day)}
            </span>
            <Icon name="arrowRight" size={16} className="text-content-muted" />
            <span className="bg-success/15 text-success rounded-lg px-2.5 py-1 font-semibold">
              <span className="sr-only">{t('coach.diff.after')} </span>
              {weekdayName(diff.after_day)}
            </span>
          </div>
        </>
      ) : (
        <p className="text-content-secondary text-sm">
          {t('coach.diff.session', {
            title: diff.session_title,
            day: weekdayName(diff.before_day),
          })}
        </p>
      )}
      {diff.before && (
        <p className="text-content-muted flex items-start gap-2 text-sm">
          <Icon name="minus" size={16} className="mt-0.5 shrink-0" />
          <span>
            <span className="sr-only">{t('coach.diff.before')} </span>
            <span className="line-through decoration-1">
              {exerciseName(diff.before.exercise_id)}
            </span>
            {', '}
            {formatSnapshot(diff.before)}
          </span>
        </p>
      )}
      {diff.after && (
        <p className="flex items-start gap-2 text-sm font-medium">
          <Icon name="plus" size={16} className="text-accent mt-0.5 shrink-0" />
          <span>
            <span className="sr-only">{t('coach.diff.after')} </span>
            {exerciseName(diff.after.exercise_id)}, {formatSnapshot(diff.after)}
          </span>
        </p>
      )}
    </m.li>
  );
};
