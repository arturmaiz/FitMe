import { AnimatePresence, m } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';

import { COACH_MESSAGE_MAX } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

interface ComposerProps {
  isBusy: boolean;
  onSend: (text: string) => Promise<boolean>;
}

const MAX_HEIGHT = 160;

/**
 * The message field: grows with the text up to five lines, sends on Enter (Shift+Enter for a
 * new line) and keeps the draft if sending fails. The send button wakes up once there is text.
 */
export const Composer = ({ isBusy, onSend }: ComposerProps) => {
  const [text, setText] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const trimmed = text.trim();
  const canSend = trimmed !== '' && !isBusy;

  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${String(Math.min(element.scrollHeight, MAX_HEIGHT))}px`;
  }, [text]);

  const send = () => {
    if (!canSend) return;
    const draft = text;
    setText('');
    void onSend(trimmed).then((isSent) => {
      if (!isSent) setText(draft);
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="bg-surface-0 border-border-strong focus-within:border-accent flex items-end gap-2 rounded-3xl border p-1.5 pl-4"
    >
      <label htmlFor="coach-message" className="sr-only">
        {t('coach.messageLabel')}
      </label>
      <textarea
        id="coach-message"
        enterKeyHint="send"
        ref={field}
        rows={1}
        value={text}
        maxLength={COACH_MESSAGE_MAX}
        placeholder={t('coach.placeholder')}
        onChange={(event) => {
          setText(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
          }
        }}
        className="placeholder:text-content-muted max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-snug outline-none"
      />
      <m.button
        type="submit"
        disabled={!canSend}
        aria-label={t('coach.send')}
        animate={{ opacity: canSend ? 1 : 0.45 }}
        whileTap={{ scale: 0.86 }}
        transition={SPRING.snappy}
        className={cn(
          'bg-accent text-on-accent relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full',
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={isBusy ? 'busy' : 'idle'}
            initial={{ x: -14, y: 14, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={{ x: 16, y: -16, opacity: 0 }}
            transition={SPRING.snappy}
          >
            <Icon name={isBusy ? 'pause' : 'send'} size={20} />
          </m.span>
        </AnimatePresence>
      </m.button>
      {text.length > COACH_MESSAGE_MAX - 100 && (
        <span className="sr-only" aria-live="polite">
          {t('coach.charactersLeft', { n: COACH_MESSAGE_MAX - text.length })}
        </span>
      )}
    </form>
  );
};
