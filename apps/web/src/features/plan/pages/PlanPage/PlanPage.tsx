import { EmptyState } from '@design/feedback';
import { PageHeader } from '@design/primitives';
import { t } from '@shared/i18n/t';

/** Placeholder; the real screen lands in Phase 5. */
const PlanPage = () => (
  <>
    <PageHeader title={t('plan.title')} />
    <EmptyState title={t('plan.empty.title')} description={t('plan.empty.description')} />
  </>
);

export default PlanPage;
