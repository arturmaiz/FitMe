import { Monitor, Moon, Sun } from 'lucide-react';

import { useMotionPreference, type MotionPreference } from '@design/motion';
import { Card, SegmentedControl } from '@design/primitives';
import { useTheme, type ThemePreference } from '@design/theme';
import { t } from '@shared/i18n/t';

/** Theme and motion preferences. Both are stored on this device. */
export const AppearanceSettings = () => {
  const { preference: theme, setPreference: setTheme } = useTheme();
  const { preference: motion, setPreference: setMotion } = useMotionPreference();

  return (
    <Card className="flex flex-col gap-6">
      <h2 className="text-title-sm font-semibold">{t('settings.appearance.title')}</h2>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-content-secondary">{t('theme.label')}</span>
        <SegmentedControl<ThemePreference>
          ariaLabel={t('theme.label')}
          value={theme}
          onValueChange={(next) => {
            setTheme(next);
          }}
          options={[
            { value: 'system', label: t('theme.system'), icon: <Monitor aria-hidden size={16} /> },
            { value: 'light', label: t('theme.light'), icon: <Sun aria-hidden size={16} /> },
            { value: 'dark', label: t('theme.dark'), icon: <Moon aria-hidden size={16} /> },
          ]}
          className="w-full"
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-content-secondary">{t('motion.label')}</span>
        <SegmentedControl<MotionPreference>
          ariaLabel={t('motion.label')}
          value={motion}
          onValueChange={setMotion}
          options={[
            { value: 'system', label: t('motion.system') },
            { value: 'reduce', label: t('motion.reduce') },
            { value: 'full', label: t('motion.full') },
          ]}
          className="w-full"
        />
        <p className="text-caption text-content-muted">{t('motion.hint')}</p>
      </div>
    </Card>
  );
};
