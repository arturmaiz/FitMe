import { EmptyState } from '@design/feedback';
import { PageHeader } from '@design/primitives';
import { t } from '@shared/i18n/t';

/** Placeholder; the real screen lands in Phase 7. */
const ProgressPage = () => (
  <>
    <PageHeader title={t('progress.title')} />
    <EmptyState title={t('progress.empty.title')} description={t('progress.empty.description')} />
  </>
);

export default ProgressPage;
