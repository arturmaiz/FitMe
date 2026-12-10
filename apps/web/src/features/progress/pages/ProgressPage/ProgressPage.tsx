import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Card } from '@design/primitives/Card';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';

import {
  useBodyMetrics,
  useCreateBodyMetric,
  useDeleteBodyMetric,
  useUpdateBodyMetric,
} from '../../api/progress.queries';
import { BodyMetricForm } from '../../components/BodyMetricForm';
import { BodyMetricTable } from '../../components/BodyMetricTable';

export const ProgressPage = () => {
  const { confirm, dialog } = useConfirmDialog();
  const metrics = useBodyMetrics();
  const editor = useEditorState();
  const createMutation = useCreateBodyMetric();
  const updateMutation = useUpdateBodyMetric();
  const deleteMutation = useDeleteBodyMetric();

  const editing =
    editor.target !== null && editor.target !== 'new'
      ? metrics.data?.find((metric) => editor.isEditing(metric.id))
      : undefined;

  return (
    <>
      <PageHeader title={t('progress.title')} description={t('progress.description')} />
      <div className="flex flex-col gap-6">
        <Card>
          <h2 className="mb-3 font-semibold">
            {editing ? t('progress.editEntry') : t('progress.newEntry')}
          </h2>
          {editing ? (
            <BodyMetricForm
              key={editing.id}
              metric={editing}
              isSaving={updateMutation.isPending}
              error={updateMutation.error}
              onCancel={editor.close}
              onSubmit={(input) => {
                updateMutation.mutate({ id: editing.id, input }, { onSuccess: editor.close });
              }}
            />
          ) : (
            <BodyMetricForm
              isSaving={createMutation.isPending}
              error={createMutation.error}
              onSubmit={(input, reset) => {
                createMutation.mutate(input, { onSuccess: reset });
              }}
            />
          )}
        </Card>

        {metrics.isPending && <SkeletonCardList label={t('common.loading')} />}
        {metrics.error && (
          <ErrorState title={t('common.loadFailed')} description={errorMessage(metrics.error)} />
        )}
        {metrics.data?.length === 0 && (
          <EmptyState
            illustration="progress"
            title={t('progress.empty')}
            description={t('progress.emptyHint')}
          />
        )}
        {metrics.data && metrics.data.length > 0 && (
          <Card>
            <BodyMetricTable
              metrics={metrics.data}
              deletingId={deleteMutation.isPending ? deleteMutation.variables : undefined}
              onEdit={(id) => {
                updateMutation.reset();
                editor.startEdit(id);
              }}
              onDelete={(id) => {
                void confirm({
                  title: t('progress.confirmDelete'),
                  confirmLabel: t('common.delete'),
                  cancelLabel: t('common.cancel'),
                  tone: 'danger',
                }).then((isConfirmed) => {
                  if (isConfirmed) deleteMutation.mutate(id);
                });
              }}
            />
          </Card>
        )}
      </div>
      {dialog}
    </>
  );
};
