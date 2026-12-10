import { Link } from 'react-router';

import { EmptyState } from '@design/feedback';
import { t } from '@shared/i18n/t';

export const NotFound = () => (
  <EmptyState
    title={t('notFound.title')}
    description={t('notFound.description')}
    action={
      <Link
        to="/"
        className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-on-accent"
      >
        {t('notFound.action')}
      </Link>
    }
  />
);
