import { useCallback, useRef, useState } from 'react';

import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

type ConfirmOptions = Omit<ConfirmDialogProps, 'isOpen' | 'onConfirm' | 'onCancel' | 'isLoading'>;

/**
 * Promise-based confirmation: `if (await confirm({...})) remove()`. Render `dialog` once in the
 * component. Only one question can be open at a time; a new one cancels the previous.
 */
export const useConfirmDialog = () => {
  // The options stay after closing so the dialog keeps its text during the exit animation.
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const resolveRef = useRef<((isConfirmed: boolean) => void) | null>(null);

  const settle = useCallback((isConfirmed: boolean) => {
    resolveRef.current?.(isConfirmed);
    resolveRef.current = null;
    setIsOpen(false);
  }, []);

  const confirm = useCallback((next: ConfirmOptions) => {
    resolveRef.current?.(false);
    setOptions(next);
    setIsOpen(true);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const dialog = options ? (
    <ConfirmDialog
      {...options}
      isOpen={isOpen}
      onConfirm={() => {
        settle(true);
      }}
      onCancel={() => {
        settle(false);
      }}
    />
  ) : null;

  return { confirm, dialog };
};
