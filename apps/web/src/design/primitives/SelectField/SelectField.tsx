import { type SelectHTMLAttributes } from 'react';

import { CONTROL_CLASSES, describedBy } from '../controlStyles';
import { Field } from '../Field';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: string | undefined;
}

export const SelectField = ({
  id,
  label,
  options,
  placeholder,
  error,
  ...props
}: SelectFieldProps) => (
  <Field id={id} label={label} error={error}>
    <select
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error)}
      className={CONTROL_CLASSES}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </Field>
);
