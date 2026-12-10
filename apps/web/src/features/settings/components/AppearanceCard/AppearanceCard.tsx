import { useReducedMotionPref } from '@design/motion';
import { Card } from '@design/primitives/Card';
import { Tabs } from '@design/primitives/Tabs';
import { Toggle } from '@design/primitives/Toggle';
import { type ThemePreference, useTheme } from '@design/theme';
import { t } from '@shared/i18n/t';

const THEME_OPTIONS = [
  { value: 'system', label: t('settings.theme.system') },
  { value: 'light', label: t('settings.theme.light') },
  { value: 'dark', label: t('settings.theme.dark') },
] as const satisfies readonly { value: ThemePreference; label: string }[];

/** Theme (system, light, dark) and the in-app reduced-motion switch. Stored on this device. */
export const AppearanceCard = () => {
  const { preference, setPreference } = useTheme();
  const motion = useReducedMotionPref();

  return (
    <Card className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t('settings.appearance.title')}</h2>
        <p className="text-content-secondary text-sm">{t('settings.appearance.description')}</p>
      </div>
      <Tabs
        label={t('settings.theme')}
        items={THEME_OPTIONS}
        value={preference}
        onValueChange={(next) => {
          setPreference(next);
        }}
      />
      <Toggle
        id="reduce-motion"
        label={t('settings.reduceMotion')}
        description={t('settings.reduceMotionHint')}
        isChecked={motion.shouldReduceMotion}
        onChange={(isChecked) => {
          motion.setPreference(isChecked ? 'reduce' : 'full');
        }}
      />
    </Card>
  );
};
