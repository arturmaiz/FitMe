import { motion } from 'motion/react';
import { Tabs as RadixTabs } from 'radix-ui';
import { useId, useState, type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { fade } from '../../motion/variants';

export interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  ariaLabel: string;
  defaultValue?: string;
  className?: string;
}

/** Keyboard-accessible tabs with an indicator that glides between triggers. */
export const Tabs = ({ items, ariaLabel, defaultValue, className }: TabsProps) => {
  const indicatorId = useId();
  const [active, setActive] = useState(defaultValue ?? items[0]?.value ?? '');

  return (
    <RadixTabs.Root
      value={active}
      onValueChange={setActive}
      className={cn('flex flex-col gap-4', className)}
    >
      <RadixTabs.List aria-label={ariaLabel} className="flex gap-1 border-b border-border">
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className="relative min-h-11 px-4 text-body font-medium text-content-muted transition-colors hover:text-content-secondary data-[state=active]:text-content-primary"
          >
            {item.label}
            {active === item.value && (
              <motion.span
                layoutId={indicatorId}
                transition={SPRING.snappy}
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent"
              />
            )}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) => (
        <RadixTabs.Content key={item.value} value={item.value} className="outline-none">
          <motion.div variants={fade} initial="initial" animate="animate">
            {item.content}
          </motion.div>
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
};
