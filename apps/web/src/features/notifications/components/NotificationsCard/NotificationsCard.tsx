import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';

import { type NotificationPrefs } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { Skeleton } from '@design/feedback/Skeleton';
import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { fade } from '@design/motion';
import { Card } from '@design/primitives/Card';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useNotificationPrefs, useSaveNotificationPrefs } from '../../api/notifications.queries';
import { DevicePush } from './components/DevicePush';
import { KindSwitches } from './components/KindSwitches';
import { QuietHours } from './components/QuietHours';

/** How long the "Saved" tick stays after a change lands. */
const SAVED_MS = 1400;

/**
 * Notification settings: this device's push switch, what to send, and quiet hours. Every change
 * saves on its own (optimistic, rolled back with a toast if the save fails), and a small tick by
 * the title confirms it, so there is no Save button to forget.
 */
export const NotificationsCard = () => {
  const prefs = useNotificationPrefs();
  const save = useSaveNotificationPrefs();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (savedAt === null) return;
    const timer = setTimeout(() => {
      setSavedAt(null);
    }, SAVED_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [savedAt]);

  const update = (next: NotificationPrefs) => {
    save.mutate(next, {
      onSuccess: () => {
        setSavedAt(Date.now());
      },
      onError: (error) => {
        toast.error(t('notifications.saveFailed'), { description: errorMessage(error) });
      },
    });
  };

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="type-title text-lg">{t('notifications.title')}</h2>
          <p className="text-content-secondary text-sm">{t('notifications.description')}</p>
        </div>
        <AnimatePresence>
          {savedAt !== null && (
            <m.span
              key={savedAt}
              variants={fade}
              initial="initial"
              animate="enter"
              exit="exit"
              role="status"
              className="text-success flex shrink-0 items-center gap-1 text-sm"
            >
              <Icon name="check" size={16} />
              {t('common.saved')}
            </m.span>
          )}
        </AnimatePresence>
      </div>

      <DevicePush />

      {prefs.isPending && <Skeleton className="h-64 rounded-xl" />}
      {prefs.error && (
        <ErrorState title={t('common.loadFailed')} description={errorMessage(prefs.error)} />
      )}
      {prefs.data && (
        <>
          <KindSwitches
            prefs={prefs.data}
            onChange={(kind, isOn) => {
              update({ ...prefs.data, [kind]: isOn });
            }}
          />
          <QuietHours
            prefs={prefs.data}
            onChange={(hours) => {
              update({ ...prefs.data, ...hours });
            }}
          />
        </>
      )}
    </Card>
  );
};
