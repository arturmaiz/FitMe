import { useState } from 'react';

import { ErrorState } from '@design/feedback/ErrorState';
import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useCoachAllowance, useCoachMessages, useCoachProposals } from '../../api/coach.queries';
import { AllowanceMeter } from '../../components/AllowanceMeter';
import { CoachEmpty } from '../../components/CoachEmpty';
import { CoachMemorySheet } from '../../components/CoachMemorySheet';
import { CoachTimeline } from '../../components/CoachTimeline';
import { Composer } from '../../components/Composer';
import { useCoachChat } from '../../hooks/useCoachChat';

const SKELETON_ROWS = ['w-3/4', 'ml-auto w-1/2', 'w-2/3', 'ml-auto w-2/5'] as const;

/**
 * The Coach tab: one running conversation with the trainee's coach, including weekly check-ins,
 * proactive messages and plan-change proposals. Free users see their weekly allowance.
 */
export const CoachPage = () => {
  const messages = useCoachMessages();
  const proposals = useCoachProposals();
  const allowance = useCoachAllowance();
  const { streaming, send } = useCoachChat();
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);

  const usage = allowance.data;
  const isWeekly = usage?.period === 'week';
  const isOut = usage !== undefined && usage.used >= usage.limit;
  const list = messages.data ?? [];

  return (
    <div className="bg-surface-0 border-border flex h-full flex-col overflow-hidden md:rounded-3xl md:border">
      <header className="border-border flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6 md:py-4">
        <div className="flex items-center gap-3">
          <span className="bg-surface-2 text-accent grid size-10 place-items-center rounded-2xl">
            <Icon name="coach" size={24} />
          </span>
          <h1 className="type-display text-3xl">{t('coach.title')}</h1>
        </div>
        <Button
          variant="secondary"
          className="rounded-full"
          onClick={() => {
            setIsMemoryOpen(true);
          }}
        >
          <Icon name="note" size={18} />
          {t('coach.memory.open')}
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 md:px-8">
        {messages.isPending && (
          <div className="flex flex-col gap-3" aria-busy aria-label={t('common.loading')}>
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
          <CoachEmpty isDisabled={isOut} onPick={(text) => void send(text)} />
        )}
        {(list.length > 0 || streaming) && (
          <CoachTimeline messages={list} proposals={proposals.data ?? []} streaming={streaming} />
        )}
      </div>

      <div className="bg-surface-1 border-border flex shrink-0 flex-col gap-2 border-t px-3 py-2 sm:px-6 md:py-4">
        {isOut ? (
          <p className="bg-surface-1 border-border rounded-2xl border p-4 text-sm" role="status">
            {isWeekly ? t('coach.allowanceUsed') : t('coach.capReached')}
          </p>
        ) : (
          <Composer isBusy={streaming !== null} onSend={send} />
        )}
        {usage && isWeekly && !isOut && <AllowanceMeter allowance={usage} />}
        <p className="text-content-muted text-center text-xs">{t('coach.disclaimer')}</p>
      </div>

      <CoachMemorySheet isOpen={isMemoryOpen} onOpenChange={setIsMemoryOpen} />
    </div>
  );
};
