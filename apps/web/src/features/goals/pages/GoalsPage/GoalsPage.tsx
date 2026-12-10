import { Spinner } from '@design/feedback/Spinner';
import { StateMessage } from '@design/feedback/StateMessage';
import { Button } from '@design/primitives/Button';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';
import { confirmAction } from '@shared/utils/confirm';

import { useCreateGoal, useDeleteGoal, useGoals, useUpdateGoal } from '../../api/goals.queries';
import { GoalCard } from '../../components/GoalCard';
import { GoalForm } from '../../components/GoalForm';

export const GoalsPage = () => {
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
      {goals.isPending && <Spinner label={t('common.loading')} />}
      {goals.error && (
        <StateMessage
          tone="danger"
          title={t('common.loadFailed')}
          description={errorMessage(goals.error)}
        />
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
          <StateMessage title={t('goals.empty')} description={t('goals.emptyHint')} />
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
                if (confirmAction(t('goals.confirmDelete'))) deleteMutation.mutate(goal.id);
              }}
            />
          ),
        )}
      </div>
    </>
  );
};
