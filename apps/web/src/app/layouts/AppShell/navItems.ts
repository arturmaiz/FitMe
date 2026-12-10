import {
  CalendarDays,
  ChartNoAxesColumn,
  Library,
  Sun,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

import type { TranslationKey } from '@shared/i18n/t';

export interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
}

/** The five primary destinations: bottom tabs on mobile, sidebar on desktop. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.today', icon: Sun },
  { to: '/plan', labelKey: 'nav.plan', icon: CalendarDays },
  { to: '/progress', labelKey: 'nav.progress', icon: ChartNoAxesColumn },
  { to: '/library', labelKey: 'nav.library', icon: Library },
  { to: '/profile', labelKey: 'nav.profile', icon: UserRound },
];

export const TAB_ROOTS = new Set(NAV_ITEMS.map((item) => item.to));
