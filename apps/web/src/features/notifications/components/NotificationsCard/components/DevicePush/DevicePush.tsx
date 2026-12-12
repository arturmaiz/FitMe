import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';

import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { EASING, fadeUp, pop } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t, type TranslationKey } from '@shared/i18n/t';
import { getPushAvailability, showTestNotification } from '@shared/lib/push/pushDevice';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { usePushDevice, useSetPushDevice } from '../../../../api/notifications.queries';
import { InstallGuideSheet } from './components/InstallGuideSheet';

type DeviceState = 'on' | 'off' | 'needs_install' | 'denied' | 'unsupported' | 'unconfigured';

const COPY: Record<DeviceState, { title: TranslationKey; body: TranslationKey }> = {
  on: { title: 'notifications.device.on', body: 'notifications.device.onHint' },
  off: { title: 'notifications.device.off', body: 'notifications.device.offHint' },
  needs_install: {
    title: 'notifications.device.install',
    body: 'notifications.device.installHint',
  },
  denied: { title: 'notifications.device.denied', body: 'notifications.device.deniedHint' },
  unsupported: {
    title: 'notifications.device.unsupported',
    body: 'notifications.device.unsupportedHint',
  },
  unconfigured: {
    title: 'notifications.device.unconfigured',
    body: 'notifications.device.unconfiguredHint',
  },
};

/** One short ring of the bell when notifications turn on: rotation only, from the top. */
const RING = { rotate: [0, -16, 13, -9, 5, 0] };

/**
 * This browser's push switch. Permission is asked only from the button tap, never on load, and
 * every state says what happens next: install first on iPhone, unblock in browser settings,
 * or turn on. Once on, a test notification shows exactly what a real one looks like.
 */
export const DevicePush = () => {
  const [availability, setAvailability] = useState(getPushAvailability);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [hasTested, setHasTested] = useState(false);
  const device = usePushDevice();
  const setDevice = useSetPushDevice();

  const isOn = device.data === true && availability === 'granted';
  const state: DeviceState = isOn
    ? 'on'
    : availability === 'granted' || availability === 'prompt'
      ? 'off'
      : availability;
  const copy = COPY[state];

  const turnOn = () => {
    setDevice.mutate(true, {
      onSuccess: () => {
        haptic('success');
        setAvailability(getPushAvailability());
      },
      onError: (error) => {
        setAvailability(getPushAvailability());
        if (error.message !== 'permission_denied') toast.error(errorMessage(error));
      },
    });
  };

  const sendTest = () => {
    showTestNotification(t('notifications.test.title'), t('notifications.test.body'))
      .then(() => {
        setHasTested(true);
        setTimeout(() => {
          setHasTested(false);
        }, 1600);
      })
      .catch((error: unknown) => {
        toast.error(errorMessage(error));
      });
  };

  return (
    <section
      aria-labelledby="device-push-title"
      className="bg-surface-2 border-border flex flex-col gap-4 rounded-xl border p-4"
    >
      <div className="flex items-start gap-3">
        <m.span
          key={state}
          aria-hidden
          {...(state === 'on' ? { animate: RING } : {})}
          transition={{ duration: 0.7, ease: EASING.standard }}
          style={{ originY: 0.1 }}
          className={cn(
            'relative flex size-11 shrink-0 items-center justify-center rounded-xl border',
            state === 'on'
              ? 'border-accent/40 bg-accent/12 text-accent'
              : 'border-border bg-surface-1 text-content-secondary',
          )}
        >
          <Icon name={state === 'on' || state === 'off' ? 'bell' : 'bellOff'} size={22} />
          <AnimatePresence>
            {state === 'on' && (
              <m.span
                variants={pop}
                initial="initial"
                animate="enter"
                exit="exit"
                className="bg-success ring-surface-2 absolute -top-1 -right-1 size-3 rounded-full ring-2"
              />
            )}
          </AnimatePresence>
        </m.span>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={state}
            variants={fadeUp}
            initial="initial"
            animate="enter"
            exit="exit"
            className="flex min-w-0 flex-col gap-0.5"
            aria-live="polite"
          >
            <h3 id="device-push-title" className="type-title text-base">
              {t(copy.title)}
            </h3>
            <p className="text-content-secondary text-sm">{t(copy.body)}</p>
          </m.div>
        </AnimatePresence>
      </div>

      {state === 'off' && (
        <Button isLoading={setDevice.isPending || device.isPending} onClick={turnOn}>
          {t('notifications.device.turnOn')}
        </Button>
      )}
      {state === 'needs_install' && (
        <Button
          variant="secondary"
          onClick={() => {
            setIsGuideOpen(true);
          }}
        >
          {t('notifications.device.showHow')}
        </Button>
      )}
      {state === 'on' && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" isSuccess={hasTested} onClick={sendTest}>
            {t('notifications.device.test')}
          </Button>
          <Button
            variant="ghost"
            isLoading={setDevice.isPending}
            onClick={() => {
              haptic('tap');
              setDevice.mutate(false, {
                onError: (error) => {
                  toast.error(errorMessage(error));
                },
              });
            }}
          >
            {t('notifications.device.turnOff')}
          </Button>
        </div>
      )}

      <InstallGuideSheet isOpen={isGuideOpen} onOpenChange={setIsGuideOpen} />
    </section>
  );
};
