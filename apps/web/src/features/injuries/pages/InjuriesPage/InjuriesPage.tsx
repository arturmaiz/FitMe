import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Button } from '@design/primitives/Button';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { PageHeader } from '@design/primitives/PageHeader';
import { HealthConsentCard, useProfile } from '@features/profile';
import { errorMessage } from '@shared/api/apiError';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';

import {
  useCreateHealthCondition,
  useDeleteHealthCondition,
  useHealthConditions,
  useUpdateHealthCondition,
} from '../../api/injuries.queries';
import { HealthConditionCard } from '../../components/HealthConditionCard';
import { HealthConditionForm } from '../../components/HealthConditionForm';

export const InjuriesPage = () => {
  const { confirm, dialog } = useConfirmDialog();
  const profile = useProfile();
  const conditions = useHealthConditions();
  const editor = useEditorState();
  const createMutation = useCreateHealthCondition();
  const updateMutation = useUpdateHealthCondition();
  const deleteMutation = useDeleteHealthCondition();

  const hasConsent = Boolean(profile.data?.health_consent_at);
  const error = profile.error ?? conditions.error;

  return (
    <>
      <PageHeader
        title={t('injuries.title')}
        description={t('injuries.description')}
        action={
          hasConsent &&
          !editor.isCreating && <Button onClick={editor.startCreate}>{t('injuries.add')}</Button>
        }
      />
      {(profile.isPending || conditions.isPending) && (
        <SkeletonCardList label={t('common.loading')} />
      )}
      {error && <ErrorState title={t('common.loadFailed')} description={errorMessage(error)} />}
      {profile.data && !hasConsent && <HealthConsentCard profile={profile.data} />}

      <div className="flex flex-col gap-4">
        {editor.isCreating && (
          <HealthConditionForm
            isSaving={createMutation.isPending}
            error={createMutation.error}
            onCancel={editor.close}
            onSubmit={(input) => {
              createMutation.mutate(input, { onSuccess: editor.close });
            }}
          />
        )}
        {conditions.data?.length === 0 && !editor.isCreating && hasConsent && (
          <EmptyState
            illustration="injuries"
            title={t('injuries.empty')}
            description={t('injuries.emptyHint')}
          />
        )}
        {conditions.data?.map((condition) =>
          editor.isEditing(condition.id) ? (
            <HealthConditionForm
              key={condition.id}
              condition={condition}
              isSaving={updateMutation.isPending}
              error={updateMutation.error}
              onCancel={editor.close}
              onSubmit={(input) => {
                updateMutation.mutate({ id: condition.id, input }, { onSuccess: editor.close });
              }}
            />
          ) : (
            <HealthConditionCard
              key={condition.id}
              condition={condition}
              isDeleting={deleteMutation.isPending && deleteMutation.variables === condition.id}
              onEdit={() => {
                updateMutation.reset();
                editor.startEdit(condition.id);
              }}
              onDelete={() => {
                void confirm({
                  title: t('injuries.confirmDelete'),
                  confirmLabel: t('common.delete'),
                  cancelLabel: t('common.cancel'),
                  tone: 'danger',
                }).then((isConfirmed) => {
                  if (isConfirmed) deleteMutation.mutate(condition.id);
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
