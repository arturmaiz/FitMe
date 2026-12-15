import { useLayoutEffect, useRef } from 'react';

import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

interface MessageSearchProps {
  search: string;
  count: number;
  current: number;
  onMatch: (index: number) => void;
  onSearch: (text: string) => void;
  onClose: () => void;
}

const control = 'hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full';

export const MessageSearch = ({
  search,
  count,
  current,
  onMatch,
  onSearch,
  onClose,
}: MessageSearchProps) => {
  const searchField = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    searchField.current?.focus();
  }, []);
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (count) onMatch((current + 1) % count);
      }}
      className="bg-surface-1 mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-3xl items-center rounded-2xl px-2"
    >
      <input
        ref={searchField}
        type="search"
        aria-label={t('coach.search')}
        placeholder={t('coach.search')}
        value={search}
        className="min-w-0 flex-1 rounded-xl p-2 text-base"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
          }
        }}
        onChange={(event) => {
          onSearch(event.target.value);
        }}
      />
      <span role="status" className="text-content-muted text-xs">
        {search.trim() &&
          (count
            ? t('coach.searchMatch', { current: current + 1, total: count })
            : t('coach.noResults'))}
      </span>
      {count > 1 && (
        <>
          <button
            type="button"
            className={control}
            aria-label={t('coach.previous')}
            onClick={() => {
              onMatch((current + count - 1) % count);
            }}
          >
            <Icon name="chevronLeft" />
          </button>
          <button type="submit" className={control} aria-label={t('coach.next')}>
            <Icon name="chevronRight" />
          </button>
        </>
      )}
      <button type="button" className={control} aria-label={t('common.close')} onClick={onClose}>
        <Icon name="close" />
      </button>
    </form>
  );
};
