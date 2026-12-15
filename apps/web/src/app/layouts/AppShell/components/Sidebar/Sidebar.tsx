import { NavLink } from 'react-router';

import { Icon } from '@design/icons/Icon';
import { LogoMark } from '@design/icons/LogoMark';
import { useSession, useSignOut } from '@features/auth';
import { useOptIns } from '@shared/api/optIns';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { visibleNavItems } from '../../navItems';
import { ThemeToggle } from '../ThemeToggle';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}

const control = 'hover:bg-surface-3 grid size-11 shrink-0 place-items-center rounded-xl';
const link =
  'flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] transition-colors hover:bg-surface-2 aria-[current=page]:bg-accent/12 aria-[current=page]:text-accent aria-[current=page]:font-medium';

export const Sidebar = ({ isCollapsed = false, onToggle, onClose }: SidebarProps) => {
  const { session } = useSession();
  const signOut = useSignOut();
  const optIns = useOptIns();
  const email = session?.user.email;
  const label = onClose ? t('common.close') : t(isCollapsed ? 'nav.expand' : 'nav.collapse');

  return (
    <div className="bg-surface-1 border-border flex border-r h-full min-h-0 flex-col gap-4 px-3 pt-[max(.75rem,env(safe-area-inset-top))] pb-[max(.75rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2 pl-2 text-lg font-semibold tracking-tight">
            <LogoMark size={31} />
            {t('app.name')}
          </div>
        )}
        <button
          type="button"
          title={label}
          aria-label={label}
          className={control}
          onClick={onClose ?? onToggle}
        >
          <Icon name={onClose ? 'close' : 'panel'} />
        </button>
      </div>
      <nav aria-label={t('nav.label')} className="min-h-0 flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-0.5">
          {visibleNavItems(optIns.data?.nutrition === true).map((item) => (
            <li key={item.to}>
              {item.group &&
                (isCollapsed ? (
                  <hr className="border-border mx-2 my-3" />
                ) : (
                  <p className="text-content-muted mt-6 mb-2 px-3 text-xs font-medium">
                    {t(item.group)}
                  </p>
                ))}
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={link}
                onClick={onClose}
                title={t(item.label)}
              >
                <Icon name={item.icon} />
                <span className={cn(isCollapsed && 'sr-only')}>{t(item.label)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-border border-t pt-2">
        <NavLink to="/profile" onClick={onClose} className={link} title={t('nav.profile')}>
          <Icon name="user" />
          <span className={isCollapsed ? 'sr-only' : 'min-w-0'}>
            {t('nav.profile')}
            <span className="text-content-muted block truncate text-xs">{email}</span>
          </span>
        </NavLink>
        <div className={cn('mt-1 flex items-center justify-between', isCollapsed && 'flex-col')}>
          <ThemeToggle />
          <button
            type="button"
            className={control}
            title={t('auth.signOut')}
            aria-label={t('auth.signOut')}
            disabled={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            <Icon name="logout" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
