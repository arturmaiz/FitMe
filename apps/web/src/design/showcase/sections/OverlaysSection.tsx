import { Info, PartyPopper, Trophy } from 'lucide-react';

import { t } from '@shared/i18n/t';

import { useConfetti } from '../../feedback/Confetti';
import { toast } from '../../feedback/Toast';
import { Button } from '../../primitives/Button';
import { Dialog, DialogClose } from '../../primitives/Dialog';
import { Sheet } from '../../primitives/Sheet';
import { Tooltip } from '../../primitives/Tooltip';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

export const OverlaysSection = () => {
  const celebrate = useConfetti();

  return (
    <ShowcaseSection id="overlays" title={t('showcase.overlays')}>
      <ShowcaseRow label={t('showcase.dialogsAndSheets')}>
        <Dialog
          title={t('showcase.dialogTitle')}
          description={t('showcase.dialogBody')}
          trigger={<Button variant="secondary">{t('showcase.openDialog')}</Button>}
          footer={
            <>
              <DialogClose asChild>
                <Button variant="ghost">{t('common.cancel')}</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="danger">{t('showcase.endWorkout')}</Button>
              </DialogClose>
            </>
          }
        />
        <Sheet
          title={t('showcase.sheetTitle')}
          description={t('showcase.sheetBody')}
          trigger={<Button variant="secondary">{t('showcase.openSheet')}</Button>}
        >
          <ul className="flex flex-col gap-2 pb-4">
            {(['showcase.swapA', 'showcase.swapB', 'showcase.swapC'] as const).map((key) => (
              <li key={key} className="rounded-lg bg-surface-2 p-4 text-body">
                {t(key)}
              </li>
            ))}
          </ul>
        </Sheet>
        <Tooltip content={t('showcase.tooltip')}>
          <button
            type="button"
            aria-label={t('showcase.tooltipTrigger')}
            className="grid size-11 place-items-center rounded-full bg-surface-2 text-content-secondary"
          >
            <Info aria-hidden size={20} />
          </button>
        </Tooltip>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.toasts')}>
        <Button
          variant="secondary"
          onClick={() => {
            toast.success(t('showcase.toastSaved'));
          }}
        >
          {t('showcase.toastSuccess')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast(t('showcase.toastDeleted'), {
              action: {
                label: t('common.undo'),
                onClick: () => {
                  toast.success(t('showcase.toastRestored'));
                },
              },
            });
          }}
        >
          {t('showcase.toastUndo')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast.error(t('showcase.toastError'));
          }}
        >
          {t('showcase.toastErrorButton')}
        </Button>
      </ShowcaseRow>
      <ShowcaseRow label={t('showcase.celebrations')}>
        <Button
          leadingIcon={<PartyPopper aria-hidden size={18} />}
          onClick={() => {
            celebrate('workout');
          }}
        >
          {t('showcase.workoutDone')}
        </Button>
        <Button
          variant="secondary"
          leadingIcon={<Trophy aria-hidden size={18} />}
          onClick={() => {
            celebrate('pr');
          }}
        >
          {t('showcase.newPr')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            celebrate('milestone');
          }}
        >
          {t('showcase.milestone')}
        </Button>
      </ShowcaseRow>
    </ShowcaseSection>
  );
};
