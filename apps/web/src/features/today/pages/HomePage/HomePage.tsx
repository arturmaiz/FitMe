import { EmptyState } from '@design/feedback';
import { Button, PageHeader } from '@design/primitives';
import { t } from '@shared/i18n/t';

/** Placeholder until the real Today screen lands in Phase 5. */
export const HomePage = () => (
  <>
    <PageHeader title={t('today.title')} subtitle={t('app.tagline')} />
    <EmptyState
      title={t('today.empty.title')}
      description={t('today.empty.description')}
      action={
        <Button size="lg" disabled>
          {t('today.empty.action')}
        </Button>
      }
    />
  </>
);
