import { EmptyState } from '@design/feedback';
import { PageHeader } from '@design/primitives';
import { t } from '@shared/i18n/t';

/** Placeholder; the real screen lands in Phase 4. */
const LibraryPage = () => (
  <>
    <PageHeader title={t('library.title')} />
    <EmptyState title={t('library.empty.title')} description={t('library.empty.description')} />
  </>
);

export default LibraryPage;
