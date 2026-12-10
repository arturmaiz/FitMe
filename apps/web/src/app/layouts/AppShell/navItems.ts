import { type IconName } from '@design/icons/Icon';
import { type TranslationKey } from '@shared/i18n/t';

export interface NavItem {
  to: string;
  label: TranslationKey;
  icon: IconName;
  end: boolean;
  /** Shown in the mobile tab bar too; the sidebar always shows every item. */
  isInTabBar: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'nav.today', icon: 'today', end: true, isInTabBar: true },
  { to: '/plan', label: 'nav.plan', icon: 'calendar', end: false, isInTabBar: true },
  { to: '/workouts', label: 'nav.workouts', icon: 'dumbbell', end: false, isInTabBar: true },
  { to: '/library', label: 'nav.library', icon: 'library', end: false, isInTabBar: true },
  { to: '/progress', label: 'nav.progress', icon: 'chart', end: false, isInTabBar: true },
  { to: '/goals', label: 'nav.goals', icon: 'target', end: false, isInTabBar: false },
  { to: '/injuries', label: 'nav.injuries', icon: 'pulse', end: false, isInTabBar: true },
  { to: '/profile', label: 'nav.profile', icon: 'user', end: false, isInTabBar: true },
];
