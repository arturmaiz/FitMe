import { type InputHTMLAttributes } from 'react';

import { CONTROL_CLASSES, describedBy } from '../controlStyles';
import { Field } from '../Field';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  isValid?: boolean;
}

export const TextField = ({ id, label, error, hint, isValid, ...props }: TextFieldProps) => (
  <Field id={id} label={label} error={error} hint={hint} isValid={isValid === true}>
    <input
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error, hint)}
      className={CONTROL_CLASSES}
      {...props}
    />
  </Field>
);
