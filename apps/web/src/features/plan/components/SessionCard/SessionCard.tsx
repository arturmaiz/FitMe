import { AnimatePresence, m } from 'motion/react';
import { useId, useState } from 'react';
import { Link } from 'react-router';

import { ACTIVITIES, pickOption, PLAN_SECTIONS } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { fadeUp } from '@design/motion';
import { Card } from '@design/primitives/Card';
import { activityColor } from '@design/tokens';
import { t, tOption } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { weekdayName } from '../../utils/weekday';
import { PlanItemRow } from '../PlanItemRow';

import type { PlanSession } from '../../model/plan.types';

interface SessionCardProps {
  session: PlanSession;
  isToday?: boolean;
  isInitiallyOpen?: boolean;
  /** Offer "Start this session" (guided mode) under the exercises. */
  hasStartLink?: boolean;
}

/** A planned session: day, title, length; expands to its exercises grouped by section. */
export const SessionCard = ({
  session,
  isToday = false,
  isInitiallyOpen = false,
  hasStartLink = false,
}: SessionCardProps) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);
  const detailsId = useId();
  const mainCount = session.items.filter((item) => item.section === 'main').length;

  return (
    <Card id={`day-${String(session.day_of_week)}`} className={cn(isToday && 'border-accent')}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-content-secondary flex items-center gap-2 text-sm">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{
                backgroundColor: activityColor(pickOption(ACTIVITIES, session.focus) ?? 'strength'),
              }}
            />
            {weekdayName(session.day_of_week)}
            {isToday && (
              <span className="bg-accent text-on-accent rounded-full px-2 py-0.5 text-xs font-medium">
                {t('plan.today')}
              </span>
            )}
          </p>
          <h3 className="text-lg font-semibold">{session.title}</h3>
          <p className="text-content-muted text-sm">
            {tOption('activity', session.focus)} ·{' '}
            {t('plan.minutes', { n: session.estimated_minutes })} ·{' '}
            {mainCount === 1 ? t('plan.exercise') : t('plan.exercises', { n: mainCount })}
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onClick={() => {
            setIsOpen((open) => !open);
          }}
          className="text-content-secondary hover:bg-surface-2 flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm whitespace-nowrap"
        >
          {t(isOpen ? 'plan.hideDetails' : 'plan.showDetails')}
          <Icon
            name="chevronRight"
            size={16}
            className={cn('transition-transform', isOpen && 'rotate-90')}
          />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            id={detailsId}
            key="details"
            variants={fadeUp}
            initial="initial"
            animate="enter"
            exit="exit"
            className="mt-3 flex flex-col gap-3"
          >
            {PLAN_SECTIONS.map((section) => {
              const items = session.items.filter((item) => item.section === section);
              if (items.length === 0) return null;
              return (
                <section key={section}>
                  <h4 className="text-content-muted text-xs font-medium tracking-wide uppercase">
                    {t(`plan.section.${section}`)}
                  </h4>
                  <ul className="divide-border divide-y">
                    {items.map((item) => (
                      <li key={item.id}>
                        <PlanItemRow item={item} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            {hasStartLink && (
              <Link
                to={`/train/${session.id}`}
                className="text-accent flex min-h-11 items-center gap-1.5 self-start text-sm font-medium underline-offset-2 hover:underline"
              >
                <Icon name="play" size={16} />
                {t('guided.startSession')}
              </Link>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </Card>
  );
};
