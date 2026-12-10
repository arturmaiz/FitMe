import { toast as sonnerToast } from 'sonner';

interface UndoOptions {
  /** The message, e.g. "Set deleted". */
  message: string;
  undoLabel: string;
  onUndo: () => void;
  /** How long the undo stays available, in ms. */
  duration?: number;
}

/**
 * App-wide toasts. `toast.success/error/info/message` come straight from sonner; `toast.undo`
 * shows a message with an Undo action, e.g. after deleting a set.
 */
export const toast = Object.assign(sonnerToast, {
  undo: ({ message, undoLabel, onUndo, duration = 6000 }: UndoOptions) =>
    sonnerToast(message, { duration, action: { label: undoLabel, onClick: onUndo } }),
});
