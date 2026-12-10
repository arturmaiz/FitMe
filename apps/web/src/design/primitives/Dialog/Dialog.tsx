import { AnimatePresence, m } from 'motion/react';
import { Dialog as RadixDialog } from 'radix-ui';
import { type ReactNode } from 'react';

import { Icon } from '../../icons/Icon';
import { fade, modalRise } from '../../motion';

interface DialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description?: string;
  /** Accessible name of the close (×) button. Omit to hide the button. */
  closeLabel?: string;
  /** Buttons, right-aligned under the body. */
  footer?: ReactNode;
  /** `alertdialog` for destructive confirmations: no close on outside click. */
  role?: 'dialog' | 'alertdialog';
  children?: ReactNode;
}

/**
 * Centred modal that rises into place over a blurred scrim. Radix traps focus, restores it on
 * close, closes on Escape and labels the dialog from its title and description.
 */
export const Dialog = ({
  isOpen,
  onOpenChange,
  title,
  description,
  closeLabel,
  footer,
  role = 'dialog',
  children,
}: DialogProps) => (
  <RadixDialog.Root open={isOpen} onOpenChange={onOpenChange}>
    <AnimatePresence>
      {isOpen && (
        <RadixDialog.Portal forceMount>
          <RadixDialog.Overlay asChild>
            <m.div
              variants={fade}
              initial="initial"
              animate="enter"
              exit="exit"
              className="bg-scrim fixed inset-0 z-(--z-dialog) backdrop-blur-sm"
            />
          </RadixDialog.Overlay>
          <div className="pointer-events-none fixed inset-0 z-(--z-dialog) flex items-end justify-center p-4 sm:items-center">
            <RadixDialog.Content
              asChild
              role={role}
              onPointerDownOutside={
                role === 'alertdialog'
                  ? (event) => {
                      event.preventDefault();
                    }
                  : undefined
              }
              {...(description ? {} : { 'aria-describedby': undefined })}
            >
              <m.div
                variants={modalRise}
                initial="initial"
                animate="enter"
                exit="exit"
                className="border-border bg-surface-1 shadow-3 pointer-events-auto relative flex w-full max-w-md flex-col gap-4 rounded-2xl border p-5 sm:p-6"
              >
                <div className="flex flex-col gap-1.5 pr-8">
                  <RadixDialog.Title className="text-lg font-semibold tracking-tight">
                    {title}
                  </RadixDialog.Title>
                  {description && (
                    <RadixDialog.Description className="text-content-secondary text-sm">
                      {description}
                    </RadixDialog.Description>
                  )}
                </div>
                {children}
                {footer && <div className="flex flex-wrap justify-end gap-2">{footer}</div>}
                {closeLabel && (
                  <RadixDialog.Close
                    aria-label={closeLabel}
                    className="text-content-secondary hover:bg-surface-2 hover:text-content-primary absolute top-3 right-3 flex size-11 items-center justify-center rounded-full transition-colors"
                  >
                    <Icon name="close" />
                  </RadixDialog.Close>
                )}
              </m.div>
            </RadixDialog.Content>
          </div>
        </RadixDialog.Portal>
      )}
    </AnimatePresence>
  </RadixDialog.Root>
);
