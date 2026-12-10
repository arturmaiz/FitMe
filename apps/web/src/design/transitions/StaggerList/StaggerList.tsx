import { m } from 'motion/react';
import { Children, isValidElement, type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { staggerContainer, staggerItem } from '../../motion';

interface StaggerListProps {
  /** Each child becomes one list item; give children stable keys. */
  children: ReactNode;
  className?: string;
  itemClassName?: string;
  label?: string;
}

/** A list whose items rise in one after another (35 ms apart) the first time it renders. */
export const StaggerList = ({ children, className, itemClassName, label }: StaggerListProps) => (
  <m.ul
    aria-label={label}
    variants={staggerContainer}
    initial="initial"
    animate="enter"
    className={cn('flex flex-col gap-3', className)}
  >
    {Children.map(children, (child) =>
      isValidElement(child) ? (
        <m.li key={child.key} variants={staggerItem} className={itemClassName}>
          {child}
        </m.li>
      ) : null,
    )}
  </m.ul>
);
