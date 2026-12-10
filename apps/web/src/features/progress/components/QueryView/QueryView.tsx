import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonChart } from '@design/feedback/SkeletonChart';
import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

interface QueryViewProps<T> {
  query: UseQueryResult<T>;
  children: (data: T, isRefreshing: boolean) => ReactNode;
}

/**
 * One progress section's states: a chart skeleton on first load, an error with retry, then the
 * content. Later refetches keep the content and report `isRefreshing` so it can dim.
 */
export const QueryView = <T,>({ query, children }: QueryViewProps<T>) => {
  if (query.data !== undefined) return children(query.data, query.isFetching);
  if (query.error) {
    return (
      <ErrorState
        title={t('common.loadFailed')}
        description={errorMessage(query.error)}
        action={
          <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
            {t('common.tryAgain')}
          </Button>
        }
      />
    );
  }
  return <SkeletonChart label={t('common.loading')} />;
};
