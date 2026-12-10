import { useMemo, useState } from 'react';

import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonGrid } from '@design/feedback/SkeletonGrid';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { ExerciseCard } from '../../components/ExerciseCard';
import { LibraryFilters } from '../../components/LibraryFilters';
import { useSafetyContext } from '../../hooks/useSafetyContext';
import { filterLibrary } from '../../utils/filterLibrary';

import type { LibraryFilter } from '../../model/library.types';

const INITIAL_FILTER: LibraryFilter = {
  search: '',
  activity: null,
  isSafeOnly: true,
  isMyEquipmentOnly: false,
};

export const LibraryPage = () => {
  const [filter, setFilter] = useState(INITIAL_FILTER);
  const { safety, equipment, isPending, error } = useSafetyContext();
  const result = useMemo(
    () => filterLibrary(filter, safety, equipment),
    [filter, safety, equipment],
  );

  return (
    <>
      <PageHeader title={t('library.title')} description={t('library.description')} />
      <LibraryFilters filter={filter} onChange={setFilter} hasEquipment={equipment !== null} />
      <div className="mt-6 flex flex-col gap-4">
        {error && <ErrorState title={t('common.loadFailed')} description={errorMessage(error)} />}
        {isPending && !error && <SkeletonGrid label={t('common.loading')} />}
        {!isPending && !error && (
          <>
            <p className="text-content-secondary text-sm" aria-live="polite">
              {t('library.count', { n: result.entries.length })}
              {result.hiddenForSafety > 0 &&
                ` · ${t('library.hidden', { n: result.hiddenForSafety })}`}
            </p>
            {result.entries.length === 0 ? (
              <EmptyState title={t('library.empty')} description={t('library.emptyHint')} />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {result.entries.map((entry) => (
                  <li key={entry.exercise.id}>
                    <ExerciseCard entry={entry} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
};
