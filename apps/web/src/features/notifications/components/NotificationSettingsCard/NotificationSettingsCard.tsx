import { useState } from 'react';

import { notificationPrefsInputSchema, type NotificationPrefs } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { Skeleton } from '@design/feedback/Skeleton';
import { Card } from '@design/primitives/Card';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useNotificationPrefs, useSaveNotificationPrefs } from '../../api/notifications.queries';
import { DeviceSection } from './components/DeviceSection';
import { PrefsForm } from './components/PrefsForm';

/** Push on this device, plus the preferences that apply to every device of the user. */
export const NotificationSettingsCard = () => {
  const { data: saved, error, isPending } = useNotificationPrefs();
  const save = useSaveNotificationPrefs();
  // An invalid combination (reminder inside quiet hours) stays local until it is fixed.
  const [draft, setDraft] = useState<NotificationPrefs | null>(null);
  const prefs = draft ?? saved;

  const onChange = (next: NotificationPrefs) => {
    if (notificationPrefsInputSchema.safeParse(next).success) {
      setDraft(null);
      save.mutate(next);
    } else {
      setDraft(next);
    }
  };

  return (
    <Card className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t('notifications.title')}</h2>
        <p className="text-content-secondary text-sm">{t('notifications.description')}</p>
      </div>
      <DeviceSection />
      {isPending && <Skeleton className="h-64 w-full" />}
      {error && <ErrorState title={t('common.loadFailed')} description={errorMessage(error)} />}
      {prefs && <PrefsForm prefs={prefs} onChange={onChange} isDisabled={save.isPending} />}
      {save.isError && (
        <p role="alert" className="text-danger text-sm">
          {errorMessage(save.error)}
        </p>
      )}
    </Card>
  );
};
