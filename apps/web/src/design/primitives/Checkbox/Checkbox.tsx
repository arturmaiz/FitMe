import { type InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
}

/**
 * A native checkbox (so react-hook-form's `register` works) with a custom box whose check path
 * draws in when ticked. The draw is CSS only and turns off under reduced motion.
 */
export const Checkbox = ({ id, label, ...props }: CheckboxProps) => (
  <div className="flex min-h-11 items-center gap-3">
    <span className="relative inline-flex size-5 shrink-0">
      <input
        id={id}
        type="checkbox"
        className="peer border-border-strong checked:border-accent checked:bg-accent size-5 cursor-pointer appearance-none rounded-md border-2 transition-colors duration-(--duration-quick)"
        {...props}
      />
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="text-on-accent pointer-events-none absolute inset-0 size-5 fill-none stroke-current stroke-3 [stroke-dasharray:24] [stroke-dashoffset:24] [stroke-linecap:round] [stroke-linejoin:round] transition-[stroke-dashoffset] duration-(--duration-base) ease-(--ease-standard) peer-checked:[stroke-dashoffset:0] motion-reduce:transition-none"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
    <label htmlFor={id} className="cursor-pointer text-sm">
      {label}
    </label>
  </div>
);
