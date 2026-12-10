import { type IconName } from '@design/icons/Icon';
import { type TranslationKey } from '@shared/i18n/t';

export interface NavItem {
  to: string;
  label: TranslationKey;
  icon: IconName;
  end: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'nav.today', icon: 'today', end: true },
  { to: '/workouts', label: 'nav.workouts', icon: 'dumbbell', end: false },
  { to: '/library', label: 'nav.library', icon: 'library', end: false },
  { to: '/progress', label: 'nav.progress', icon: 'chart', end: false },
  { to: '/goals', label: 'nav.goals', icon: 'target', end: false },
  { to: '/injuries', label: 'nav.injuries', icon: 'pulse', end: false },
  { to: '/profile', label: 'nav.profile', icon: 'user', end: false },
];
