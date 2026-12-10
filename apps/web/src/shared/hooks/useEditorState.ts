import { useState } from 'react';

/** Which item of a list is being edited: none, a new one, or an existing one by id. */
export type EditorTarget = null | 'new' | { id: string };

export const useEditorState = () => {
  const [target, setTarget] = useState<EditorTarget>(null);
  return {
    target,
    isCreating: target === 'new',
    isEditing: (id: string) => target !== null && target !== 'new' && target.id === id,
    startCreate: () => {
      setTarget('new');
    },
    startEdit: (id: string) => {
      setTarget({ id });
    },
    close: () => {
      setTarget(null);
    },
  };
};
