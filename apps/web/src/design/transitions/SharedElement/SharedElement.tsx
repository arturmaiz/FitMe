import { type HTMLAttributes } from 'react';

interface SharedElementProps extends HTMLAttributes<HTMLDivElement> {
  /** The same name on both pages links the two elements, e.g. `workout-${id}`. */
  name: string;
}

const toIdent = (name: string) => name.replace(/[^a-zA-Z0-9_-]/g, '-');

/**
 * Marks an element for a View Transitions morph: give the card on the list and the header on the
 * detail page the same `name`, and navigate with `<Link viewTransition>`. The browser morphs one
 * into the other (position and size via transforms); browsers without the API just navigate.
 */
export const SharedElement = ({ name, style, ...props }: SharedElementProps) => (
  <div style={{ ...style, viewTransitionName: toIdent(name) }} {...props} />
);
