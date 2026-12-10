import { type ReactNode } from 'react';
import { Drawer } from 'vaul';

interface SheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}

/**
 * Bottom sheet. Drag the handle or the sheet down to dismiss: release velocity decides whether it
 * snaps closed or back open, and the blurred backdrop fades with the drag. Focus is trapped while
 * open, as in Dialog.
 */
export const Sheet = ({ isOpen, onOpenChange, title, description, children }: SheetProps) => (
  <Drawer.Root open={isOpen} onOpenChange={onOpenChange}>
    <Drawer.Portal>
      <Drawer.Overlay className="bg-scrim fixed inset-0 z-(--z-sheet) backdrop-blur-sm" />
      <Drawer.Content
        {...(description ? {} : { 'aria-describedby': undefined })}
        className="border-border glass fixed inset-x-0 bottom-0 z-(--z-sheet) mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl border border-b-0 pb-[env(safe-area-inset-bottom)] outline-none"
      >
        <div
          aria-hidden
          className="bg-border-strong mx-auto mt-3 h-1.5 w-10 shrink-0 rounded-full"
        />
        <div className="flex flex-col gap-1 px-5 pt-4 pb-2">
          <Drawer.Title className="text-lg font-semibold tracking-tight">{title}</Drawer.Title>
          {description && (
            <Drawer.Description className="text-content-secondary text-sm">
              {description}
            </Drawer.Description>
          )}
        </div>
        <div className="overflow-y-auto px-5 pt-2 pb-6">{children}</div>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>
);
