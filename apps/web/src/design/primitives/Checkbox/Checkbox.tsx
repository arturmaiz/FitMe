import { type InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
}

export const Checkbox = ({ id, label, ...props }: CheckboxProps) => (
  <div className="flex min-h-11 items-center gap-3">
    <input
      id={id}
      type="checkbox"
      className="size-5 rounded accent-[var(--color-accent)]"
      {...props}
    />
    <label htmlFor={id} className="text-sm">
      {label}
    </label>
  </div>
);
