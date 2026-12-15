import { type IconName } from '@design/icons/Icon';
import { type TranslationKey } from '@shared/i18n/t';

interface NavItem {
  to: string;
  label: TranslationKey;
  icon: IconName;
  group?: TranslationKey;
  optIn?: 'nutrition';
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/coach', label: 'nav.coach', icon: 'coach' },
  { to: '/', label: 'nav.today', icon: 'today' },
  { to: '/plan', label: 'nav.plan', icon: 'calendar', group: 'nav.training' },
  { to: '/workouts', label: 'nav.workouts', icon: 'dumbbell' },
  { to: '/library', label: 'nav.library', icon: 'library' },
  { to: '/progress', label: 'nav.progress', icon: 'chart', group: 'nav.health' },
  { to: '/goals', label: 'nav.goals', icon: 'target' },
  { to: '/injuries', label: 'nav.injuries', icon: 'pulse' },
  { to: '/nutrition', label: 'nav.nutrition', icon: 'bowl', optIn: 'nutrition' },
];

export const visibleNavItems = (isNutritionOn: boolean): readonly NavItem[] =>
  NAV_ITEMS.filter((item) => item.optIn !== 'nutrition' || isNutritionOn);
