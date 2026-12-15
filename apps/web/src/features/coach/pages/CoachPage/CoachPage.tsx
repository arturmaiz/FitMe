import { useLayoutEffect, useRef, useState } from 'react';

import { COACH_MESSAGE_MAX } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { useReducedMotionPref } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { CoachMark } from '@design/primitives/CoachMark';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useCoachAllowance, useCoachMessages, useCoachProposals } from '../../api/coach.queries';
import { AllowanceMeter } from '../../components/AllowanceMeter';
import { CoachEmpty } from '../../components/CoachEmpty';
import { CoachMemorySheet } from '../../components/CoachMemorySheet';
import { CoachTimeline } from '../../components/CoachTimeline';
import { Composer } from '../../components/Composer';
import { MessageSearch } from '../../components/MessageSearch';
import { useCoachChat } from '../../hooks/useCoachChat';

const SKELETON_ROWS = ['ml-auto w-1/2', 'w-3/4', 'ml-auto w-2/5', 'w-2/3'] as const;
const control = 'hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full';

export const CoachPage = () => {
  const messages = useCoachMessages();
  const proposals = useCoachProposals();
  const allowance = useCoachAllowance();
  const { streaming, stopped, send, stop } = useCoachChat();
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState<string | null>(null);
  const [matchIndex, setMatchIndex] = useState(0);
  const [isFollowing, setIsFollowing] = useState(true);
  const { shouldReduceMotion } = useReducedMotionPref();
  const field = useRef<HTMLTextAreaElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const usage = allowance.data;
  const isWeekly = usage?.period === 'week';
  const isOut = usage !== undefined && usage.used >= usage.limit;
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${String(element.scrollHeight)}px`;
  }, [draft, isOut]);

  const list = messages.data ?? [];
  const query = search?.trim().toLocaleLowerCase();
  const matches = query
    ? list.filter((message) => message.content.toLocaleLowerCase().includes(query))
    : [];
  const current = Math.min(matchIndex, Math.max(0, matches.length - 1));
  const selectedId = matches[current]?.id;
  const isSearching = search !== null;

  useLayoutEffect(() => {
    if (selectedId)
      content.current?.querySelector('[data-match]')?.scrollIntoView({ block: 'center' });
  }, [selectedId]);

  // Follow only while at the bottom. A reader scrolling through history keeps their position.
  useLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame || !content.current || !isFollowing || isSearching) return;
    const follow = () => {
      frame.scrollTop = frame.scrollHeight;
    };
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(frame);
    observer.observe(content.current);
    return () => {
      observer.disconnect();
    };
  }, [isFollowing, isSearching]);

  const closeSearch = () => {
    setSearch(null);
    setMatchIndex(0);
    if (isSearching) searchButton.current?.focus();
  };

  const ask = (text: string) => {
    if (streaming || isOut) return;
    closeSearch();
    setIsFollowing(true);
    setDraft('');
    field.current?.focus({ preventScroll: true });
    void send(text.trim()).then((saved) => {
      if (!saved) setDraft((currentDraft) => currentDraft || text);
    });
  };

  const edit = (text: string) => {
    closeSearch();
    setDraft(text);
    field.current?.focus({ preventScroll: true });
  };

  return (
    <div className="coach-canvas bg-surface-0 flex h-full flex-col overflow-hidden">
      <header className="flex min-h-[calc(3.75rem+env(safe-area-inset-top))] shrink-0 items-center justify-between gap-2 pt-[env(safe-area-inset-top)] pr-3 pl-15 md:px-6">
        <h1 className="flex items-center gap-1 text-lg font-semibold tracking-tight">
          <CoachMark size={36} />
          {t('coach.title')}
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            ref={searchButton}
            className={control}
            aria-label={t('coach.search')}
            aria-expanded={isSearching}
            title={t('coach.search')}
            onClick={() => {
              if (isSearching) closeSearch();
              else setSearch('');
            }}
          >
            <Icon name="search" />
          </button>
          <Button
            variant="ghost"
            onClick={() => {
              setIsMemoryOpen(true);
            }}
          >
            <Icon name="note" size={18} />
            {t('coach.memory.open')}
          </Button>
        </div>
      </header>
      {isSearching && (
        <MessageSearch
          search={search}
          count={matches.length}
          current={current}
          onMatch={setMatchIndex}
          onClose={closeSearch}
          onSearch={(value) => {
            setSearch(value);
            setMatchIndex(0);
          }}
        />
      )}
      <div
        ref={viewport}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        onScroll={(event) => {
          const frame = event.currentTarget;
          setIsFollowing(frame.scrollHeight - frame.scrollTop - frame.clientHeight < 48);
        }}
      >
        <div
          ref={content}
          className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-5 py-5 md:px-7"
        >
          {messages.isPending && (
            <div className="flex flex-col gap-6" aria-busy aria-label={t('common.loading')}>
              {SKELETON_ROWS.map((width) => (
                <Skeleton key={width} className={`h-12 rounded-2xl ${width}`} />
              ))}
            </div>
          )}
          {messages.error && (
            <ErrorState
              title={t('common.loadFailed')}
              description={errorMessage(messages.error)}
              action={
                <Button variant="secondary" size="sm" onClick={() => void messages.refetch()}>
                  {t('common.tryAgain')}
                </Button>
              }
            />
          )}
          {messages.isSuccess && list.length === 0 && !streaming && (
            <CoachEmpty
              isDisabled={isOut}
              onPick={
                draft
                  ? (text) => {
                      edit([draft, text].join('\n').slice(0, COACH_MESSAGE_MAX));
                    }
                  : ask
              }
            />
          )}
          {(list.length > 0 || streaming) && (
            <div className="mb-auto">
              <CoachTimeline
                messages={list}
                proposals={proposals.data ?? []}
                streaming={streaming}
                stopped={stopped}
                selectedId={selectedId}
                onEdit={isOut || streaming || draft ? undefined : edit}
                onRetry={isOut || streaming || draft ? undefined : ask}
              />
            </div>
          )}
        </div>
      </div>
      <div className="relative mx-auto flex w-full max-w-3xl shrink-0 flex-col gap-2 px-3 pt-2 pb-[max(.75rem,env(safe-area-inset-bottom))] md:px-6 md:pb-5">
        {!isFollowing && !isSearching && (
          <button
            type="button"
            aria-label={t('coach.latest')}
            className="bg-surface-0 border-border shadow-2 absolute -top-12 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full border"
            onClick={() => {
              const frame = viewport.current;
              frame?.scrollTo({
                top: frame.scrollHeight,
                behavior: shouldReduceMotion ? 'instant' : 'smooth',
              });
            }}
          >
            <Icon name="arrowUp" className="rotate-180" />
          </button>
        )}
        {isOut && !streaming ? (
          <p className="bg-surface-1 rounded-2xl p-4 text-sm" role="status">
            {isWeekly ? t('coach.allowanceUsed') : t('coach.capReached')}
          </p>
        ) : (
          <Composer
            field={field}
            text={draft}
            onChange={setDraft}
            isBusy={streaming !== null}
            onSend={() => {
              ask(draft);
            }}
            onStop={stop}
          />
        )}
        {usage && isWeekly && !isOut && <AllowanceMeter allowance={usage} />}
        <p className="text-content-muted text-center text-xs">{t('coach.disclaimer')}</p>
      </div>
      <CoachMemorySheet isOpen={isMemoryOpen} onOpenChange={setIsMemoryOpen} />
    </div>
  );
};
