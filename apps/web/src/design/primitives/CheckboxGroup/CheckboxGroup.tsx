import { type InputHTMLAttributes } from 'react';

import type { SelectOption } from '../SelectField';

interface CheckboxGroupProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  legend: string;
  options: readonly SelectOption[];
  error?: string | undefined;
}

/** A set of checkboxes sharing one field name; react-hook-form collects the checked values. */
export const CheckboxGroup = ({ id, legend, options, error, ...props }: CheckboxGroupProps) => (
  <fieldset className="flex flex-col gap-2" aria-describedby={error ? `${id}-error` : undefined}>
    <legend className="mb-1 text-sm font-medium text-[var(--color-content-secondary)]">
      {legend}
    </legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option.value}
          htmlFor={`${id}-${option.value}`}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm has-checked:border-[var(--color-accent)] has-checked:bg-[var(--color-surface-2)]"
        >
          <input
            id={`${id}-${option.value}`}
            type="checkbox"
            value={option.value}
            className="size-4 accent-[var(--color-accent)]"
            {...props}
          />
          {option.label}
        </label>
      ))}
    </div>
    {error && (
      <p id={`${id}-error`} role="alert" className="text-xs text-[var(--color-danger)]">
        {error}
      </p>
    )}
  </fieldset>
);
