import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';

import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Button } from '@design/primitives/Button';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useDeleteWorkout, useSaveWorkout, useWorkout } from '../../api/workout.queries';
import { WorkoutForm } from '../../components/WorkoutForm';

/** Create (`/workouts/new`) or edit (`/workouts/:workoutId`) a workout with its sets. */
export const WorkoutEditorPage = () => {
  const { confirm, dialog } = useConfirmDialog();
  const { workoutId } = useParams();
  const navigate = useNavigate();
  const isNew = workoutId === undefined;
  // A client-generated id makes a retried "create" idempotent instead of creating duplicates.
  const id = useMemo(() => workoutId ?? crypto.randomUUID(), [workoutId]);
  const workout = useWorkout(workoutId);
  const saveMutation = useSaveWorkout();
  const deleteMutation = useDeleteWorkout();

  const goBack = () => {
    void navigate('/workouts');
  };

  return (
    <>
      <PageHeader
        title={isNew ? t('workout.newTitle') : t('workout.editTitle')}
        action={
          !isNew && (
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() => {
                void confirm({
                  title: t('workout.confirmDelete'),
                  confirmLabel: t('common.delete'),
                  cancelLabel: t('common.cancel'),
                  tone: 'danger',
                }).then((isConfirmed) => {
                  if (!isConfirmed) return;
                  deleteMutation.mutate(id, { onSuccess: goBack });
                });
              }}
            >
              {t('common.delete')}
            </Button>
          )
        }
      />
      {deleteMutation.isError && (
        <p role="alert" className="mb-4 text-sm text-[var(--color-danger)]">
          {errorMessage(deleteMutation.error)}
        </p>
      )}
      {!isNew && workout.isPending && <SkeletonCardList label={t('common.loading')} />}
      {workout.error && (
        <ErrorState title={t('common.loadFailed')} description={errorMessage(workout.error)} />
      )}
      {(isNew || workout.data) && (
        <WorkoutForm
          key={workout.data?.updated_at ?? 'new'}
          {...(workout.data ? { workout: workout.data } : {})}
          isSaving={saveMutation.isPending}
          error={saveMutation.error}
          onCancel={goBack}
          onSubmit={(input) => {
            saveMutation.mutate({ id, input }, { onSuccess: goBack });
          }}
        />
      )}
      {dialog}
    </>
  );
};
