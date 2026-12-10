import {
  isQuietHour,
  NOTIFICATION_FREQUENCIES,
  NOTIFICATION_KINDS,
  type NotificationFrequency,
  type NotificationPrefs,
} from '@hayde/domain';

import { SelectField } from '@design/primitives/SelectField';
import { Tabs } from '@design/primitives/Tabs';
import { Toggle } from '@design/primitives/Toggle';
import { t, type TranslationKey } from '@shared/i18n/t';

import { HOUR_OPTIONS } from '../../../../utils/formatHour';

interface PrefsFormProps {
  prefs: NotificationPrefs;
  onChange: (next: NotificationPrefs) => void;
  isDisabled: boolean;
}

const FREQUENCY_ITEMS = NOTIFICATION_FREQUENCIES.map((value) => ({
  value,
  label: t(`notifications.frequency.${value}` as TranslationKey),
}));

type HourField = 'reminder_hour' | 'quiet_start' | 'quiet_end';

/** Which messages to get, when, and how often. Every change saves at once. */
export const PrefsForm = ({ prefs, onChange, isDisabled }: PrefsFormProps) => {
  const isReminderQuiet = isQuietHour(prefs.reminder_hour, prefs.quiet_start, prefs.quiet_end);

  const hourSelect = (field: HourField, label: string, error?: string) => (
    <SelectField
      id={`notification-${field}`}
      label={label}
      options={HOUR_OPTIONS}
      value={String(prefs[field])}
      disabled={isDisabled}
      error={error}
      onChange={(event) => {
        onChange({ ...prefs, [field]: Number(event.target.value) });
      }}
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-sm font-semibold">{t('notifications.kinds.title')}</legend>
        {NOTIFICATION_KINDS.map((kind) => (
          <Toggle
            key={kind}
            id={`notification-${kind}`}
            label={t(`notifications.kind.${kind}` as TranslationKey)}
            description={t(`notifications.kind.${kind}.hint` as TranslationKey)}
            isChecked={prefs[kind]}
            isDisabled={isDisabled}
            onChange={(isChecked) => {
              onChange({ ...prefs, [kind]: isChecked });
            }}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-semibold">{t('notifications.timing.title')}</legend>
        {hourSelect(
          'reminder_hour',
          t('notifications.timing.reminderHour'),
          isReminderQuiet ? t('notifications.timing.reminderInQuiet') : undefined,
        )}
        <div className="grid grid-cols-2 gap-3">
          {hourSelect('quiet_start', t('notifications.timing.quietStart'))}
          {hourSelect('quiet_end', t('notifications.timing.quietEnd'))}
        </div>
        <p className="text-content-muted text-xs">{t('notifications.timing.quietHint')}</p>
      </fieldset>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">{t('notifications.frequency.title')}</p>
        <Tabs<NotificationFrequency>
          label={t('notifications.frequency.title')}
          items={FREQUENCY_ITEMS}
          value={prefs.frequency}
          onValueChange={(frequency) => {
            onChange({ ...prefs, frequency });
          }}
        />
        <p className="text-content-muted text-xs">
          {t(`notifications.frequency.${prefs.frequency}.hint` as TranslationKey)}
        </p>
      </div>
    </div>
  );
};
