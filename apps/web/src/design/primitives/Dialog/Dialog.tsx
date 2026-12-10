import { X } from 'lucide-react';
import { Dialog as RadixDialog } from 'radix-ui';

import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { ReactNode } from 'react';

interface DialogProps {
  title: string;
  description?: string;
  children?: ReactNode;
  /** Actions row, rendered at the bottom (thumb zone on mobile). */
  footer?: ReactNode;
  /** Optional trigger element; omit it to control the dialog with `open`. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Centered modal that rises into place. Focus is trapped while open (Radix). */
export const Dialog = ({
  title,
  description,
  children,
  footer,
  trigger,
  open,
  onOpenChange,
  className,
}: DialogProps) => (
  <RadixDialog.Root
    {...(open === undefined ? {} : { open })}
    {...(onOpenChange ? { onOpenChange } : {})}
  >
    {trigger !== undefined && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-black/50 backdrop-blur-sm data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
      <RadixDialog.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-(--z-modal) flex max-h-[85dvh] w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-surface-1 p-6 shadow-3 data-[state=closed]:animate-rise-out data-[state=open]:animate-rise-in',
          className,
        )}
        {...(description === undefined ? { 'aria-describedby': undefined } : {})}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <RadixDialog.Title className="text-title font-semibold">{title}</RadixDialog.Title>
            {description !== undefined && (
              <RadixDialog.Description className="text-body text-content-secondary">
                {description}
              </RadixDialog.Description>
            )}
          </div>
          <RadixDialog.Close
            aria-label={t('common.close')}
            className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-content-muted hover:bg-surface-2 hover:text-content-primary"
          >
            <X aria-hidden size={20} />
          </RadixDialog.Close>
        </div>
        {children}
        {footer !== undefined && <div className="flex flex-wrap justify-end gap-2">{footer}</div>}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
);

/** Wrap an action in this (with `asChild`) to close the dialog when it is pressed. */
export const DialogClose = (props: RadixDialog.DialogCloseProps) => (
  <RadixDialog.Close {...props} />
);
