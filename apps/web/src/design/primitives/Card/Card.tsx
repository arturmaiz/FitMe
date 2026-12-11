import { type HTMLAttributes, type PointerEvent, useRef } from 'react';

import { cn } from '@shared/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Hover lift and a cursor-following spotlight, for cards that open something. */
  isInteractive?: boolean;
}

/**
 * Surface for grouped content: flat, with a hairline border and no shadow, so elevation stays
 * meaningful for things that really float (sheets, dialogs, toasts). Interactive cards lift on
 * hover and show a soft spotlight that follows the cursor; the spotlight moves with `transform`.
 */
export const Card = ({ isInteractive = false, className, children, ...props }: CardProps) => {
  const spotlightRef = useRef<HTMLSpanElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const spotlight = spotlightRef.current;
    if (!spotlight || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    spotlight.style.transform = `translate(${event.clientX - rect.left}px, ${event.clientY - rect.top}px)`;
  };

  return (
    <div
      className={cn(
        'border-border bg-surface-1 relative overflow-hidden rounded-2xl border p-4 sm:p-5',
        isInteractive &&
          'group hover:border-border-strong hover:shadow-2 transition-[translate,box-shadow,border-color] duration-(--duration-base) ease-(--ease-standard) hover:-translate-y-0.5 motion-reduce:hover:translate-y-0',
        className,
      )}
      onPointerMove={isInteractive ? onPointerMove : undefined}
      {...props}
    >
      {isInteractive && (
        <span
          ref={spotlightRef}
          aria-hidden
          className="pointer-events-none absolute -top-40 -left-40 size-80 rounded-full bg-[radial-gradient(closest-side,oklch(from_var(--color-accent)_l_c_h/0.12),transparent)] opacity-0 transition-opacity duration-(--duration-base) group-hover:opacity-100"
        />
      )}
      {children}
    </div>
  );
};
