import { m } from 'motion/react';
import { Tabs as RadixTabs } from 'radix-ui';
import { type ReactNode, useId } from 'react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion';

export interface TabItem<V extends string> {
  value: V;
  label: string;
  /** Panel content. Omit for a segmented control that only switches a value. */
  content?: ReactNode;
}

interface TabsProps<V extends string> {
  label: string;
  items: readonly TabItem<V>[];
  value: V;
  onValueChange: (value: V) => void;
  className?: string;
}

/** Segmented tabs. The active pill slides between tabs as one shared layout element. */
export const Tabs = <V extends string>({
  label,
  items,
  value,
  onValueChange,
  className,
}: TabsProps<V>) => {
  const pillId = useId();

  return (
    <RadixTabs.Root
      value={value}
      onValueChange={(next) => {
        const item = items.find((candidate) => candidate.value === next);
        if (item) onValueChange(item.value);
      }}
      className={cn('flex flex-col gap-4', className)}
    >
      <RadixTabs.List
        aria-label={label}
        className="bg-surface-2 flex gap-1 overflow-x-auto rounded-full p-1"
      >
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              'relative flex min-h-11 flex-1 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors',
              item.value === value
                ? 'text-content-primary'
                : 'text-content-secondary hover:text-content-primary',
            )}
          >
            {item.value === value && (
              <m.span
                layoutId={pillId}
                transition={SPRING.snappy}
                className="bg-surface-0 shadow-1 absolute inset-0 rounded-full"
              />
            )}
            <span className="relative">{item.label}</span>
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) =>
        item.content === undefined ? null : (
          <RadixTabs.Content
            key={item.value}
            value={item.value}
            className="focus-visible:outline-none"
          >
            {item.content}
          </RadixTabs.Content>
        ),
      )}
    </RadixTabs.Root>
  );
};
