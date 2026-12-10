import { AnimatePresence, m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { useTheme } from '@design/theme';
import { t } from '@shared/i18n/t';

/** Flips between light and dark; the new theme reveals in a circle from the button. */
export const ThemeToggle = () => {
  const { theme, setPreference } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = t(next === 'light' ? 'theme.toLight' : 'theme.toDark');

  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPreference(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
      className="text-content-secondary hover:bg-surface-2 hover:text-content-primary relative flex size-11 items-center justify-center overflow-hidden rounded-full transition-colors"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={theme}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={SPRING.snappy}
        >
          <Icon name={theme === 'dark' ? 'moon' : 'sun'} />
        </m.span>
      </AnimatePresence>
    </button>
  );
};
