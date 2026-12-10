import { useState } from 'react';

import { useConfetti } from '@design/feedback/Confetti';
import { toast } from '@design/feedback/Toast';
import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { Dialog } from '@design/primitives/Dialog';
import { Sheet } from '@design/primitives/Sheet';
import { t, tOption } from '@shared/i18n/t';

import { ShowcaseSection } from '../ShowcaseSection';

export const OverlaysSection = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { confirm, dialog } = useConfirmDialog();
  const fireConfetti = useConfetti();

  return (
    <ShowcaseSection
      id="overlays"
      title={t('showcase.overlays.title')}
      description={t('showcase.overlays.description')}
    >
      <Card className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setIsDialogOpen(true);
          }}
        >
          {t('showcase.overlays.dialog')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            void confirm({
              title: t('workout.confirmDelete'),
              confirmLabel: t('common.delete'),
              cancelLabel: t('common.cancel'),
              tone: 'danger',
            }).then((isConfirmed) => {
              if (isConfirmed) toast.success(t('showcase.overlays.deleted'));
            });
          }}
        >
          {t('showcase.overlays.confirm')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setIsSheetOpen(true);
          }}
        >
          {t('showcase.overlays.sheet')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast.success(t('common.saved'));
          }}
        >
          {t('showcase.overlays.toast')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast.undo({
              message: t('showcase.overlays.setDeleted'),
              undoLabel: t('common.undo'),
              onUndo: () => {
                toast(t('showcase.overlays.restored'));
              },
            });
          }}
        >
          {t('showcase.overlays.undoToast')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast.error(t('common.loadFailed'));
          }}
        >
          {t('showcase.overlays.errorToast')}
        </Button>
        <Button
          onClick={() => {
            void fireConfetti('celebrate');
          }}
        >
          {t('showcase.overlays.confetti')}
        </Button>
      </Card>

      <Dialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={t('showcase.overlays.dialogTitle')}
        description={t('showcase.overlays.dialogBody')}
        closeLabel={t('common.close')}
        footer={
          <Button
            onClick={() => {
              setIsDialogOpen(false);
            }}
          >
            {t('common.close')}
          </Button>
        }
      />
      <Sheet
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        title={t('showcase.overlays.sheetTitle')}
        description={t('showcase.overlays.sheetBody')}
      >
        <div className="flex flex-col gap-2">
          {['strength', 'running', 'yoga', 'mobility'].map((activity) => (
            <Button
              key={activity}
              variant="secondary"
              className="justify-start"
              onClick={() => {
                setIsSheetOpen(false);
              }}
            >
              {tOption('activity', activity)}
            </Button>
          ))}
        </div>
      </Sheet>
      {dialog}
    </ShowcaseSection>
  );
};
