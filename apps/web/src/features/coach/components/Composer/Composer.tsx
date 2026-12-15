import { m } from 'motion/react';
import { DropdownMenu } from 'radix-ui';

import { COACH_MESSAGE_MAX } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';

import { SUGGESTIONS } from '../../model/suggestions';

import type { RefObject } from 'react';

interface ComposerProps {
  field: RefObject<HTMLTextAreaElement | null>;
  text: string;
  onChange: (value: string) => void;
  isBusy: boolean;
  onSend: () => void;
  onStop: () => void;
}

export const Composer = ({ field, text, onChange, isBusy, onSend, onStop }: ComposerProps) => {
  const canSend = text.trim() !== '' && !isBusy;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
      className="coach-input bg-surface-1 border-border-strong focus-within:border-accent flex items-end gap-1 rounded-[1.85rem] border p-1.5 shadow-[0_3px_18px_rgb(0_0_0/0.08)] transition-colors"
    >
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          className="hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
          aria-label={t('coach.prompts')}
          title={t('coach.prompts')}
        >
          <Icon name="plus" size={23} />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="top"
            align="start"
            sideOffset={12}
            collisionPadding={12}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              field.current?.focus();
            }}
            className="bg-surface-0 border-border shadow-3 z-(--z-overlay) max-h-(--radix-dropdown-menu-content-available-height) w-[min(21rem,90vw)] overflow-y-auto rounded-2xl border p-2"
          >
            {SUGGESTIONS.map(({ key, icon }) => (
              <DropdownMenu.Item
                key={key}
                onSelect={() => {
                  onChange(
                    [text.trim(), t(key)].filter(Boolean).join('\n').slice(0, COACH_MESSAGE_MAX),
                  );
                }}
                className="data-highlighted:bg-surface-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl p-3 text-sm outline-none"
              >
                <Icon name={icon} size={18} />
                {t(key)}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <textarea
        id="coach-message"
        dir="auto"
        aria-label={t('coach.messageLabel')}
        enterKeyHint="send"
        ref={field}
        rows={1}
        value={text}
        maxLength={COACH_MESSAGE_MAX}
        placeholder={t('coach.placeholder')}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (canSend) onSend();
          }
        }}
        className="placeholder:text-content-muted max-h-[min(10rem,30dvh)] min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 outline-none"
      />
      <m.button
        key={isBusy ? 'stop' : 'send'}
        type={isBusy ? 'button' : 'submit'}
        onClick={isBusy ? onStop : undefined}
        disabled={!canSend && !isBusy}
        aria-label={t(isBusy ? 'coach.stop' : 'coach.send')}
        whileTap={{ scale: 0.94 }}
        transition={SPRING.snappy}
        className="text-on-accent grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-60"
      >
        <span className="bg-accent grid size-9 place-items-center rounded-full">
          {isBusy ? (
            <span className="bg-on-accent size-3.5 rounded-xs" />
          ) : (
            <Icon name="arrowUp" size={22} strokeWidth={2.3} />
          )}
        </span>
      </m.button>
      {text.length > COACH_MESSAGE_MAX - 100 && (
        <span className="sr-only" aria-live="polite">
          {t('coach.charactersLeft', { n: COACH_MESSAGE_MAX - text.length })}
        </span>
      )}
    </form>
  );
};
