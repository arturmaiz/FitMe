import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { listItem } from '../../motion/variants';
import { Spinner } from '../../primitives/Spinner';

export type StageStatus = 'done' | 'active' | 'pending';

interface StageRowProps {
  label: string;
  status: StageStatus;
}

export const StageRow = ({ label, status }: StageRowProps) => (
  <motion.li variants={listItem} className="flex min-h-10 items-center gap-3">
    <span className="grid size-6 place-items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {status === 'done' && (
          <motion.span
            key="done"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={SPRING.bouncy}
            className="grid size-6 place-items-center rounded-full bg-accent text-on-accent"
          >
            <Check aria-hidden size={14} strokeWidth={3} />
          </motion.span>
        )}
        {status === 'active' && (
          <motion.span key="active" exit={{ opacity: 0 }} className="text-accent">
            <Spinner size={20} label="" />
          </motion.span>
        )}
        {status === 'pending' && (
          <motion.span
            key="pending"
            exit={{ opacity: 0 }}
            className="size-2 rounded-full bg-surface-3"
          />
        )}
      </AnimatePresence>
    </span>
    <span
      className={cn(
        'text-body transition-colors',
        status === 'pending' ? 'text-content-muted' : 'text-content-primary',
        status === 'active' && 'font-medium',
      )}
    >
      {label}
    </span>
  </motion.li>
);
