import { m } from 'motion/react';
import { type ReactNode } from 'react';
import Markdown from 'react-markdown';

import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { DURATION, EASING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

interface MessageBubbleProps {
  author: 'user' | 'coach';
  isOutreach?: boolean;
  isStreaming?: boolean;
  onEdit?: (() => void) | undefined;
  onRetry?: (() => void) | undefined;
  children: ReactNode;
}

const action =
  'text-content-muted hover:text-content-primary hover:bg-surface-2 grid size-11 place-items-center rounded-full transition-colors';

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(t('coach.copied'));
  } catch {
    toast.error(t('coach.copyFailed'));
  }
};

export const MessageBubble = ({
  author,
  isOutreach,
  isStreaming,
  onEdit,
  onRetry,
  children,
}: MessageBubbleProps) => {
  const isOwn = author === 'user';
  const text = typeof children === 'string' ? children : '';
  return (
    <m.div
      initial={isStreaming ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.quick, ease: EASING.standard }}
      className={cn('group flex min-w-0 flex-col', isOwn ? 'items-end' : 'items-start')}
    >
      {isOutreach && (
        <p className="text-content-secondary mb-2 flex items-center gap-1.5 text-sm font-medium">
          <Icon name="sparkle" size={16} />
          {t('coach.noticed')}
        </p>
      )}
      <span className="sr-only">{isOwn ? t('coach.you') : t('coach.coachSaid')}</span>
      <div
        dir="auto"
        className={cn(
          'text-base leading-[1.65] [overflow-wrap:anywhere]',
          isOwn
            ? 'bg-coach-bubble max-w-[85%] rounded-[1.55rem] px-5 py-2.5 whitespace-pre-wrap sm:max-w-[75%]'
            : 'coach-answer w-full',
        )}
      >
        {!isOwn && text ? (
          <Markdown
            skipHtml
            allowedElements={[
              'p',
              'strong',
              'em',
              'ul',
              'ol',
              'li',
              'blockquote',
              'code',
              'pre',
              'h2',
              'h3',
              'h4',
              'br',
              'hr',
            ]}
            unwrapDisallowed
          >
            {text}
          </Markdown>
        ) : (
          children
        )}
      </div>
      {!isStreaming && text && (
        <div
          className={cn(
            'flex',
            isOwn
              ? '-mr-2 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100 pointer-coarse:opacity-100!'
              : '-ml-3',
          )}
        >
          <button
            type="button"
            className={action}
            title={t('coach.copy')}
            aria-label={t('coach.copy')}
            onClick={() => void copy(text)}
          >
            <Icon name="copy" size={18} />
          </button>
          {onEdit && (
            <button
              type="button"
              className={action}
              title={t('coach.edit')}
              aria-label={t('coach.edit')}
              onClick={onEdit}
            >
              <Icon name="edit" size={17} />
            </button>
          )}
          {onRetry && (
            <button
              type="button"
              className={action}
              title={t('coach.retry')}
              aria-label={t('coach.retry')}
              onClick={onRetry}
            >
              <Icon name="retry" size={18} />
            </button>
          )}
        </div>
      )}
    </m.div>
  );
};
