import { m } from 'motion/react';

import { Icon, type IconName } from '@design/icons/Icon';
import { staggerContainer, staggerItem } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { Sheet } from '@design/primitives/Sheet';
import { t, type TranslationKey } from '@shared/i18n/t';

interface InstallGuideSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const STEPS: readonly { icon: IconName; title: TranslationKey; body: TranslationKey }[] = [
  { icon: 'share', title: 'notifications.install.share', body: 'notifications.install.shareHint' },
  {
    icon: 'addSquare',
    title: 'notifications.install.add',
    body: 'notifications.install.addHint',
  },
  { icon: 'bell', title: 'notifications.install.open', body: 'notifications.install.openHint' },
];

/**
 * iPhone and iPad deliver push only to a Home Screen web app, so this walks through adding Hayde
 * there. The steps are a real sequence, so they are numbered; they stagger in as the sheet opens.
 */
export const InstallGuideSheet = ({ isOpen, onOpenChange }: InstallGuideSheetProps) => (
  <Sheet
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    title={t('notifications.install.title')}
    description={t('notifications.install.description')}
  >
    <m.ol
      className="flex flex-col gap-1"
      variants={staggerContainer}
      initial="initial"
      animate="enter"
    >
      {STEPS.map((step, index) => (
        <m.li key={step.title} variants={staggerItem} className="flex gap-4 py-3">
          <span className="relative flex flex-col items-center">
            <span className="bg-surface-2 text-accent border-border flex size-11 items-center justify-center rounded-xl border">
              <Icon name={step.icon} size={22} />
            </span>
            {index < STEPS.length - 1 && (
              <span aria-hidden className="bg-border mt-1 w-px flex-1" />
            )}
          </span>
          <span className="flex flex-col gap-0.5 pt-1">
            <span className="type-title text-base">
              <span className="text-content-muted tabular mr-2">{index + 1}</span>
              {t(step.title)}
            </span>
            <span className="text-content-secondary text-sm">{t(step.body)}</span>
          </span>
        </m.li>
      ))}
    </m.ol>
    <Button
      className="mt-4 w-full"
      onClick={() => {
        onOpenChange(false);
      }}
    >
      {t('notifications.install.done')}
    </Button>
  </Sheet>
);
