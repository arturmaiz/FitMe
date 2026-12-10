import { type TextareaHTMLAttributes } from 'react';

import { cn } from '@shared/utils/cn';

import { CONTROL_CLASSES, describedBy } from '../controlStyles';
import { Field } from '../Field';

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string | undefined;
}

export const TextAreaField = ({ id, label, error, ...props }: TextAreaFieldProps) => (
  <Field id={id} label={label} error={error}>
    <textarea
      id={id}
      rows={3}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error)}
      className={cn(CONTROL_CLASSES, 'py-2')}
      {...props}
    />
  </Field>
);
