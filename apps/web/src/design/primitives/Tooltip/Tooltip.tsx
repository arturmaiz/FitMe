import { AnimatePresence, m } from 'motion/react';
import { Tooltip as RadixTooltip } from 'radix-ui';
import { type ReactElement, type ReactNode, useState } from 'react';

import { DURATION, EASING } from '../../motion';

interface TooltipProps {
  content: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** A single focusable element (usually a button) that the tooltip describes. */
  children: ReactElement;
}

/**
 * Hover and focus hint. Each tooltip carries its own provider, so the positioning code loads only
 * on screens that use one.
 */
export const Tooltip = ({ content, side = 'top', children }: TooltipProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <RadixTooltip.Provider delayDuration={400}>
      <RadixTooltip.Root open={isOpen} onOpenChange={setIsOpen}>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <AnimatePresence>
          {isOpen && (
            <RadixTooltip.Portal forceMount>
              <RadixTooltip.Content side={side} sideOffset={8} asChild>
                <m.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: DURATION.quick, ease: EASING.standard }}
                  className="bg-content-primary text-surface-0 shadow-2 z-(--z-tooltip) max-w-xs origin-(--radix-tooltip-content-transform-origin) rounded-lg px-2.5 py-1.5 text-xs font-medium"
                >
                  {content}
                </m.div>
              </RadixTooltip.Content>
            </RadixTooltip.Portal>
          )}
        </AnimatePresence>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
};
