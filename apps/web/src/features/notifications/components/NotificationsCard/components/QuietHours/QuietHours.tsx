import { m } from 'motion/react';

import { isQuietHour, type NotificationPrefs } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { DURATION, EASING } from '@design/motion';
import { SelectField } from '@design/primitives/SelectField';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

interface QuietHoursProps {
  prefs: NotificationPrefs;
  onChange: (next: Pick<NotificationPrefs, 'quiet_start' | 'quiet_end'>) => void;
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const RULER_LABELS = [0, 6, 12, 18];

const hourFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const formatHour = (hour: number): string => hourFormat.format(new Date(2000, 0, 1, hour));
const shortHourFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric' });
const formatShortHour = (hour: number): string =>
  shortHourFormat.format(new Date(2000, 0, 1, hour));

const HOUR_OPTIONS = HOURS.map((hour) => ({ value: String(hour), label: formatHour(hour) }));

/**
 * Quiet hours as a 24-hour ruler: each hour is a tick, and quiet ticks fill in with the night
 * colour. Changing either end refills the ruler with a short stagger that runs outward from the
 * start, so the change reads as a sweep across the night. Only opacity and scale animate.
 */
export const QuietHours = ({ prefs, onChange }: QuietHoursProps) => {
  const hasQuiet = prefs.quiet_start !== prefs.quiet_end;

  return (
    <section aria-labelledby="quiet-hours-title" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Icon name="moon" size={18} className="text-content-secondary" />
        <h3 id="quiet-hours-title" className="type-title text-base">
          {t('notifications.quiet.title')}
        </h3>
      </div>

      <div aria-hidden className="flex flex-col gap-1.5">
        <div className="flex h-9 items-end gap-[3px]">
          {HOURS.map((hour) => {
            const isQuiet = isQuietHour(prefs, hour);
            const distance = (hour - prefs.quiet_start + 24) % 24;
            return (
              <m.span
                key={hour}
                className={cn(
                  'h-full flex-1 origin-bottom rounded-sm',
                  isQuiet ? 'bg-content-secondary/55' : 'bg-accent/70',
                )}
                initial={false}
                animate={{ scaleY: isQuiet ? 0.45 : 1, opacity: isQuiet ? 0.7 : 1 }}
                transition={{
                  duration: DURATION.quick,
                  ease: EASING.standard,
                  delay: distance * 0.012,
                }}
              />
            );
          })}
        </div>
        <div className="text-content-muted tabular relative h-4 text-xs">
          {RULER_LABELS.map((hour) => (
            <span
              key={hour}
              className="absolute -translate-x-1/2 first:translate-x-0"
              style={{ left: `${String((hour / 24) * 100)}%` }}
            >
              {formatShortHour(hour)}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SelectField
          id="quiet-start"
          label={t('notifications.quiet.from')}
          options={HOUR_OPTIONS}
          value={String(prefs.quiet_start)}
          onChange={(event) => {
            onChange({ quiet_start: Number(event.target.value), quiet_end: prefs.quiet_end });
          }}
        />
        <SelectField
          id="quiet-end"
          label={t('notifications.quiet.until')}
          options={HOUR_OPTIONS}
          value={String(prefs.quiet_end)}
          onChange={(event) => {
            onChange({ quiet_start: prefs.quiet_start, quiet_end: Number(event.target.value) });
          }}
        />
      </div>
      <p className="text-content-secondary text-sm" aria-live="polite">
        {hasQuiet
          ? t('notifications.quiet.summary', {
              from: formatHour(prefs.quiet_start),
              until: formatHour(prefs.quiet_end),
            })
          : t('notifications.quiet.none')}
      </p>
    </section>
  );
};
