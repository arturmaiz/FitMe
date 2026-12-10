import { type ReactNode } from 'react';

interface ChoiceGroupProps {
  legend: string;
  children: ReactNode;
}

/** A labelled, wrapping row of chips. */
export const ChoiceGroup = ({ legend, children }: ChoiceGroupProps) => (
  <fieldset>
    <legend className="text-content-secondary pb-3 text-sm font-medium">{legend}</legend>
    <div className="flex flex-wrap gap-2">{children}</div>
  </fieldset>
);
