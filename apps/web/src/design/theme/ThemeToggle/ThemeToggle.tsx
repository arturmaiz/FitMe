import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { useTheme } from '../useTheme';

import type { MouseEvent } from 'react';

interface ThemeToggleProps {
  className?: string;
}

/** Icon button that flips light/dark with a circular reveal from the button. */
export const ThemeToggle = ({ className }: ThemeToggleProps) => {
  const { resolvedTheme, setPreference } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPreference(isDark ? 'light' : 'dark', {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={{ scale: 0.9 }}
      transition={SPRING.snappy}
      aria-label={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
      className={cn(
        'relative grid size-11 place-items-center overflow-hidden rounded-full text-content-secondary hover:bg-surface-2 hover:text-content-primary',
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={resolvedTheme}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={SPRING.gentle}
          className="grid place-items-center"
        >
          {isDark ? <Moon aria-hidden size={20} /> : <Sun aria-hidden size={20} />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
};
