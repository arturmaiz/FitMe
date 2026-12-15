import { useState } from 'react';
import { Link } from 'react-router';

import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Icon } from '@design/icons/Icon';
import { PageHeader } from '@design/primitives/PageHeader';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';

import { useWorkouts } from '../../api/workout.queries';
import { WorkoutCard } from '../../components/WorkoutCard';
import { usePendingWorkouts } from '../../hooks/useWorkoutSync';

const LINK_BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 text-sm font-medium text-[var(--color-on-accent)]';

export const WorkoutsPage = () => {
  const workouts = useWorkouts();
  const pending = usePendingWorkouts();
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase();
  const visible = workouts.data?.filter((workout) =>
    [workout.title, tOption('activity', workout.activity)].some((value) =>
      value.toLocaleLowerCase().includes(query),
    ),
  );

  return (
    <>
      <PageHeader
        title={t('workout.title')}
        description={t('workout.description')}
        action={
          <Link to="/workouts/new" className={LINK_BUTTON}>
            <Icon name="plus" size={17} />
            {t('workout.add')}
          </Link>
        }
      />
      {pending > 0 && (
        <p
          role="status"
          className="bg-surface-2 text-content-secondary mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm"
        >
          <Icon name="offline" size={16} />
          {t(pending === 1 ? 'guided.pendingOne' : 'guided.pending', { n: pending })}
        </p>
      )}
      {workouts.isPending && <SkeletonCardList label={t('common.loading')} />}
      {workouts.error && (
        <ErrorState title={t('common.loadFailed')} description={errorMessage(workouts.error)} />
      )}
      {workouts.data?.length === 0 && (
        <EmptyState
          illustration="workouts"
          title={t('workout.empty')}
          description={t('workout.emptyHint')}
        />
      )}
      {workouts.data && workouts.data.length > 0 && (
        <div className="mb-5">
          <TextField
            id="workouts-search"
            type="search"
            label={t('workout.search')}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
          {query && visible?.length === 0 && (
            <p role="status" className="text-content-secondary mt-4 text-sm">
              {t('workout.noMatch')}
            </p>
          )}
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {visible?.map((workout) => (
          <li key={workout.id}>
            <WorkoutCard workout={workout} />
          </li>
        ))}
      </ul>
    </>
  );
};
