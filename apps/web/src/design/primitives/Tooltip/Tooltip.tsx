import { Tooltip as RadixTooltip } from 'radix-ui';

import type { ReactElement } from 'react';

interface TooltipProps {
  content: string;
  /** A single focusable element; it becomes the trigger. */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

/** Hover and focus hint. Needs `TooltipProvider` once at the app root. */
export const Tooltip = ({ content, children, side = 'top' }: TooltipProps) => (
  <RadixTooltip.Root>
    <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
    <RadixTooltip.Portal>
      <RadixTooltip.Content
        side={side}
        sideOffset={8}
        className="z-(--z-tooltip) rounded-sm bg-content-primary px-2.5 py-1.5 text-caption font-medium text-surface-0 shadow-2 data-[state=closed]:animate-pop-out data-[state=delayed-open]:animate-pop-in data-[state=instant-open]:animate-pop-in"
      >
        {content}
        <RadixTooltip.Arrow className="fill-content-primary" />
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  </RadixTooltip.Root>
);

/** Mount once at the app root; it shares hover delays between tooltips. */
export const TooltipProvider = (props: RadixTooltip.TooltipProviderProps) => (
  <RadixTooltip.Provider {...props} />
);
