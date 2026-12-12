import { type IconName } from '@design/icons/Icon';
import { type TranslationKey } from '@shared/i18n/t';

export interface NavItem {
  to: string;
  label: TranslationKey;
  icon: IconName;
  end: boolean;
  /** Shown in the mobile tab bar too; the sidebar always shows every item. */
  isInTabBar: boolean;
  /** Shown only after the trainee turns this opt-in feature on. */
  optIn?: 'nutrition';
}

/** The items to show, given which opt-in features are on. */
export const visibleNavItems = (isNutritionOn: boolean): readonly NavItem[] =>
  NAV_ITEMS.filter((item) => item.optIn !== 'nutrition' || isNutritionOn);

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'nav.today', icon: 'today', end: true, isInTabBar: true },
  { to: '/plan', label: 'nav.plan', icon: 'calendar', end: false, isInTabBar: true },
  { to: '/coach', label: 'nav.coach', icon: 'coach', end: false, isInTabBar: true },
  {
    to: '/nutrition',
    label: 'nav.nutrition',
    icon: 'bowl',
    end: false,
    isInTabBar: true,
    optIn: 'nutrition',
  },
  // On phones these two are reached from Today and from Profile → More, to keep the tab bar at
  // seven items at most.
  { to: '/workouts', label: 'nav.workouts', icon: 'dumbbell', end: false, isInTabBar: false },
  { to: '/library', label: 'nav.library', icon: 'library', end: false, isInTabBar: false },
  { to: '/progress', label: 'nav.progress', icon: 'chart', end: false, isInTabBar: true },
  { to: '/goals', label: 'nav.goals', icon: 'target', end: false, isInTabBar: false },
  { to: '/injuries', label: 'nav.injuries', icon: 'pulse', end: false, isInTabBar: true },
  { to: '/profile', label: 'nav.profile', icon: 'user', end: false, isInTabBar: true },
];
