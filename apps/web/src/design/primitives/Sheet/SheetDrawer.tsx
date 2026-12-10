import { Drawer } from 'vaul';

import { cn } from '@shared/utils/cn';

import type { ReactNode } from 'react';

export interface SheetProps {
  title: string;
  description?: string;
  children?: ReactNode;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** vaul implementation of `Sheet`, loaded on demand (vaul injects its styles on import). */
const SheetDrawer = ({
  title,
  description,
  children,
  trigger,
  open,
  onOpenChange,
  className,
}: SheetProps) => (
  <Drawer.Root
    {...(open === undefined ? {} : { open })}
    {...(onOpenChange ? { onOpenChange } : {})}
  >
    {trigger !== undefined && <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>}
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-(--z-overlay) bg-black/45 backdrop-blur-sm" />
      <Drawer.Content
        className={cn(
          'fixed inset-x-0 bottom-0 z-(--z-modal) mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-2xl border border-b-0 border-border bg-surface-1 pb-[max(1.5rem,var(--safe-bottom))] shadow-3 outline-none',
          className,
        )}
        {...(description === undefined ? { 'aria-describedby': undefined } : {})}
      >
        <Drawer.Handle className="mt-3 mb-2 !h-1.5 !w-10 !bg-border" />
        <div className="flex flex-col gap-1 px-6 pt-2 pb-4">
          <Drawer.Title className="text-title font-semibold">{title}</Drawer.Title>
          {description !== undefined && (
            <Drawer.Description className="text-body text-content-secondary">
              {description}
            </Drawer.Description>
          )}
        </div>
        <div className="overflow-y-auto px-6">{children}</div>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>
);

// Default export so `Sheet` can `lazy()` it; this file is never imported directly.
// eslint-disable-next-line import-x/no-default-export
export default SheetDrawer;
