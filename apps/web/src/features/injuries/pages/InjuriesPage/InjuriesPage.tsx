import { Spinner } from '@design/feedback/Spinner';
import { StateMessage } from '@design/feedback/StateMessage';
import { Button } from '@design/primitives/Button';
import { PageHeader } from '@design/primitives/PageHeader';
import { HealthConsentCard, useProfile } from '@features/profile';
import { errorMessage } from '@shared/api/apiError';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';
import { confirmAction } from '@shared/utils/confirm';

import {
  useCreateHealthCondition,
  useDeleteHealthCondition,
  useHealthConditions,
  useUpdateHealthCondition,
} from '../../api/injuries.queries';
import { HealthConditionCard } from '../../components/HealthConditionCard';
import { HealthConditionForm } from '../../components/HealthConditionForm';

export const InjuriesPage = () => {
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
      {(profile.isPending || conditions.isPending) && <Spinner label={t('common.loading')} />}
      {error && (
        <StateMessage
          tone="danger"
          title={t('common.loadFailed')}
          description={errorMessage(error)}
        />
      )}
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
          <StateMessage title={t('injuries.empty')} description={t('injuries.emptyHint')} />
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
                if (confirmAction(t('injuries.confirmDelete'))) deleteMutation.mutate(condition.id);
              }}
            />
          ),
        )}
      </div>
    </>
  );
};
