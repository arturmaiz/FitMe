import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { EmptyIllustration } from '../../icons/illustrations';
import { listContainer, listItem } from '../../motion/variants';

import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  /** The clear next step, usually a Button. */
  action?: ReactNode;
  illustration?: ReactNode;
  className?: string;
}

export const EmptyState = ({
  title,
  description,
  action,
  illustration,
  className,
}: EmptyStateProps) => (
  <motion.section
    variants={listContainer}
    initial="initial"
    animate="animate"
    className={cn('mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center', className)}
  >
    <motion.div variants={listItem}>{illustration ?? <EmptyIllustration />}</motion.div>
    <motion.h2 variants={listItem} className="text-title font-semibold">
      {title}
    </motion.h2>
    {description !== undefined && (
      <motion.p variants={listItem} className="text-body text-content-secondary">
        {description}
      </motion.p>
    )}
    {action !== undefined && (
      <motion.div variants={listItem} className="mt-3">
        {action}
      </motion.div>
    )}
  </motion.section>
);
