import { Card } from '@design/primitives/Card';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { useEditorState } from '@shared/hooks/useEditorState';
import { t } from '@shared/i18n/t';

import {
  useCreateBodyMetric,
  useDeleteBodyMetric,
  useUpdateBodyMetric,
} from '../../api/progress.queries';
import { BodyMetricForm } from '../BodyMetricForm';
import { BodyMetricTable } from '../BodyMetricTable';

import type { BodyMetric } from '../../api/progress.api';

interface BodyMetricEditorProps {
  metrics: readonly BodyMetric[];
}

/** Log, edit and delete body-weight entries. */
export const BodyMetricEditor = ({ metrics }: BodyMetricEditorProps) => {
  const { confirm, dialog } = useConfirmDialog();
  const editor = useEditorState();
  const createMutation = useCreateBodyMetric();
  const updateMutation = useUpdateBodyMetric();
  const deleteMutation = useDeleteBodyMetric();

  const editing =
    editor.target !== null && editor.target !== 'new'
      ? metrics.find((metric) => editor.isEditing(metric.id))
      : undefined;

  return (
    <>
      <Card>
        <h3 className="mb-3 font-semibold">
          {editing ? t('progress.editEntry') : t('progress.newEntry')}
        </h3>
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
      {metrics.length > 0 && (
        <Card>
          <BodyMetricTable
            metrics={metrics}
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
      {dialog}
    </>
  );
};
