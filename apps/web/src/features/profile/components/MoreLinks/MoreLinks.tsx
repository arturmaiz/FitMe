import { Link } from 'react-router';

import { Icon, type IconName } from '@design/icons/Icon';
import { t, type TranslationKey } from '@shared/i18n/t';

const LINKS: readonly { to: string; label: TranslationKey; icon: IconName }[] = [
  { to: '/workouts', label: 'nav.workouts', icon: 'dumbbell' },
  { to: '/library', label: 'nav.library', icon: 'library' },
  { to: '/goals', label: 'nav.goals', icon: 'target' },
];

/** On phones, the pages that don't fit in the tab bar. The desktop sidebar lists them already. */
export const MoreLinks = () => (
  <nav aria-labelledby="profile-more" className="md:hidden">
    <h2 id="profile-more" className="mb-2 text-lg">
      {t('profile.more')}
    </h2>
    <ul className="border-border flex flex-col border-t">
      {LINKS.map((link) => (
        <li key={link.to} className="border-border border-b">
          <Link
            to={link.to}
            className="hover:bg-surface-1 flex min-h-13 items-center gap-3 px-1 text-sm font-medium transition-colors"
          >
            <Icon name={link.icon} className="text-content-secondary" />
            <span className="flex-1">{t(link.label)}</span>
            <Icon name="chevronRight" size={16} className="text-content-muted" />
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);
