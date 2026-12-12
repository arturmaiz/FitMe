import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { fadeUp } from '@design/motion';
import { t } from '@shared/i18n/t';

interface CheckinCardProps {
  content: string;
  createdAt: string;
}

const DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Splits off the closing "Next step:" so it can stand on its own line. */
const splitNextStep = (content: string): { body: string; step: string | null } => {
  const index = content.search(/next step:/i);
  if (index < 0) return { body: content, step: null };
  return {
    body: content.slice(0, index).trim(),
    step: capitalize(
      content
        .slice(index)
        .replace(/^next step:\s*/i, '')
        .trim(),
    ),
  };
};

/** The weekly check-in: a note on the chart, with its one next step set apart. */
export const CheckinCard = ({ content, createdAt }: CheckinCardProps) => {
  const { body, step } = splitNextStep(content);
  return (
    <m.article
      variants={fadeUp}
      initial="initial"
      animate="enter"
      aria-label={t('coach.checkin')}
      className="bg-surface-1 border-border relative overflow-hidden rounded-2xl border p-4 pl-5"
    >
      <span aria-hidden className="bg-accent absolute inset-y-0 left-0 w-1" />
      <header className="mb-2 flex items-center gap-2">
        <Icon name="calendar" size={18} className="text-accent" />
        <h3 className="text-base">{t('coach.checkin')}</h3>
        <span className="text-content-muted ml-auto text-xs">
          {DATE.format(new Date(createdAt))}
        </span>
      </header>
      <p className="text-[0.95rem] leading-relaxed whitespace-pre-wrap">{body}</p>
      {step && (
        <p className="border-border mt-3 flex gap-2 border-t pt-3 text-sm font-medium">
          <Icon name="arrowRight" size={18} className="text-accent mt-0.5" />
          <span>
            <span className="sr-only">{t('coach.nextStep')} </span>
            {step}
          </span>
        </p>
      )}
    </m.article>
  );
};
