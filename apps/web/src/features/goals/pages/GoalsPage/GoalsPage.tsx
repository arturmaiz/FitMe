import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Button } from '@design/primitives/Button';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';

import { useCreateGoal, useDeleteGoal, useGoals, useUpdateGoal } from '../../api/goals.queries';
import { GoalCard } from '../../components/GoalCard';
import { GoalForm } from '../../components/GoalForm';

export const GoalsPage = () => {
  const { confirm, dialog } = useConfirmDialog();
  const goals = useGoals();
  const editor = useEditorState();
  const createMutation = useCreateGoal();
  const updateMutation = useUpdateGoal();
  const deleteMutation = useDeleteGoal();

  return (
    <>
      <PageHeader
        title={t('goals.title')}
        description={t('goals.description')}
        action={
          !editor.isCreating && <Button onClick={editor.startCreate}>{t('goals.add')}</Button>
        }
      />
      {goals.isPending && <SkeletonCardList label={t('common.loading')} />}
      {goals.error && (
        <ErrorState title={t('common.loadFailed')} description={errorMessage(goals.error)} />
      )}

      <div className="flex flex-col gap-4">
        {editor.isCreating && (
          <GoalForm
            isSaving={createMutation.isPending}
            error={createMutation.error}
            onCancel={editor.close}
            onSubmit={(input) => {
              createMutation.mutate(input, { onSuccess: editor.close });
            }}
          />
        )}
        {goals.data?.length === 0 && !editor.isCreating && (
          <EmptyState
            illustration="goals"
            title={t('goals.empty')}
            description={t('goals.emptyHint')}
          />
        )}
        {goals.data?.map((goal) =>
          editor.isEditing(goal.id) ? (
            <GoalForm
              key={goal.id}
              goal={goal}
              isSaving={updateMutation.isPending}
              error={updateMutation.error}
              onCancel={editor.close}
              onSubmit={(input) => {
                updateMutation.mutate({ id: goal.id, input }, { onSuccess: editor.close });
              }}
            />
          ) : (
            <GoalCard
              key={goal.id}
              goal={goal}
              isDeleting={deleteMutation.isPending && deleteMutation.variables === goal.id}
              onEdit={() => {
                updateMutation.reset();
                editor.startEdit(goal.id);
              }}
              onDelete={() => {
                void confirm({
                  title: t('goals.confirmDelete'),
                  confirmLabel: t('common.delete'),
                  cancelLabel: t('common.cancel'),
                  tone: 'danger',
                }).then((isConfirmed) => {
                  if (isConfirmed) deleteMutation.mutate(goal.id);
                });
              }}
            />
          ),
        )}
      </div>
      {dialog}
    </>
  );
};
