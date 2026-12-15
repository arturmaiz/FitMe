import { m } from 'motion/react';
import { type ReactNode } from 'react';

import { Icon } from '@design/icons/Icon';
import { LogoMark } from '@design/icons/LogoMark';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

interface MessageBubbleProps {
  author: 'user' | 'coach';
  /** Outreach messages carry a small "your coach noticed" line. */
  isOutreach?: boolean;
  /** Shows the coach's mark beside the bubble (the first of a run). */
  hasAvatar?: boolean;
  children: ReactNode;
}

/**
 * One message. The trainee's sit right on tape cyan; the coach's sit left on the raised surface
 * with its mark. Each one rises in from its own corner.
 */
export const MessageBubble = ({
  author,
  isOutreach = false,
  hasAvatar = true,
  children,
}: MessageBubbleProps) => {
  const isOwn = author === 'user';
  return (
    <m.div
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SPRING.gentle}
      style={{ originX: isOwn ? 1 : 0, originY: 1 }}
      className={cn('flex items-end gap-2', isOwn ? 'justify-end' : 'justify-start')}
    >
      {!isOwn && (
        <span
          aria-hidden
          className={cn(
            'bg-surface-2 border-border flex size-8 shrink-0 items-center justify-center rounded-full border',
            !hasAvatar && 'invisible',
          )}
        >
          <LogoMark size={18} />
        </span>
      )}
      <div
        className={cn(
          'min-w-0 max-w-[min(85%,55ch)] rounded-[1.35rem] px-4 py-3 text-base [overflow-wrap:anywhere] leading-relaxed whitespace-pre-wrap',
          isOwn
            ? 'bg-accent text-on-accent rounded-br-md'
            : 'bg-surface-1 border-border rounded-bl-md border',
        )}
      >
        {isOutreach && (
          <p className="text-accent mb-1 flex items-center gap-1.5 text-xs font-semibold">
            <Icon name="sparkle" size={14} />
            {t('coach.noticed')}
          </p>
        )}
        <span className="sr-only">{isOwn ? t('coach.you') : t('coach.coachSaid')}</span>
        {children}
      </div>
    </m.div>
  );
};
