import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

/** Stands in for exercises whose animation hasn't been authored yet. */
export const StaticPoseCard = ({ name }: { name: string }) => (
  <div className="bg-surface-1 border-border text-content-secondary flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 text-center sm:aspect-[16/10]">
    <Icon name="user" size={40} className="text-content-muted" />
    <p className="text-content-primary font-medium">{name}</p>
    <p className="max-w-xs text-sm">{t('player.comingSoon')}</p>
  </div>
);
