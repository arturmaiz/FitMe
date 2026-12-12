import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { Sheet } from '@design/primitives/Sheet';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useClearCoachNotes, useCoachNotes } from '../../api/coach.queries';

interface CoachMemorySheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** What the coach remembers about the trainee, word for word, with a way to clear it. */
export const CoachMemorySheet = ({ isOpen, onOpenChange }: CoachMemorySheetProps) => {
  const notes = useCoachNotes();
  const clear = useClearCoachNotes();
  const { confirm, dialog } = useConfirmDialog();
  const text = notes.data ?? '';

  const onClear = async () => {
    const isConfirmed = await confirm({
      title: t('coach.memory.clearTitle'),
      description: t('coach.memory.clearDescription'),
      confirmLabel: t('coach.memory.clear'),
      cancelLabel: t('common.cancel'),
      tone: 'danger',
    });
    if (!isConfirmed) return;
    clear.mutate(undefined, {
      onSuccess: () => {
        haptic('success');
        toast.success(t('coach.memory.cleared'));
      },
      onError: (error) => {
        toast.error(errorMessage(error));
      },
    });
  };

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t('coach.memory.title')}
      description={t('coach.memory.description')}
    >
      <div className="flex flex-col gap-4">
        {text === '' ? (
          <p className="text-content-secondary border-border rounded-2xl border border-dashed p-4 text-sm">
            {t('coach.memory.empty')}
          </p>
        ) : (
          <blockquote className="bg-surface-1 border-border rounded-2xl border p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {text}
          </blockquote>
        )}
        <Button
          variant="secondary"
          disabled={text === ''}
          isLoading={clear.isPending}
          onClick={() => void onClear()}
        >
          <Icon name="trash" size={18} />
          {t('coach.memory.clear')}
        </Button>
      </div>
      {dialog}
    </Sheet>
  );
};
