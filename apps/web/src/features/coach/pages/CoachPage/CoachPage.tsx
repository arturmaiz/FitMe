import { useState } from 'react';

import { ErrorState } from '@design/feedback/ErrorState';
import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { PageHeader } from '@design/primitives/PageHeader';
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
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <PageHeader
        title={t('coach.title')}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsMemoryOpen(true);
            }}
          >
            <Icon name="note" size={18} />
            {t('coach.memory.open')}
          </Button>
        }
      />

      <div className="flex-1">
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

      <div className="bg-surface-0 sticky bottom-0 -mx-4 mt-6 flex flex-col gap-2 px-4 pt-2 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 md:pb-6">
        {isOut ? (
          <p className="bg-surface-1 border-border rounded-2xl border p-4 text-sm" role="status">
            {isWeekly ? t('coach.allowanceUsed') : t('coach.capReached')}
          </p>
        ) : (
          <Composer isBusy={streaming !== null} onSend={send} />
        )}
        {usage && isWeekly && !isOut && <AllowanceMeter allowance={usage} />}
        <p className="text-content-muted text-center text-[0.7rem]">{t('coach.disclaimer')}</p>
      </div>

      <CoachMemorySheet isOpen={isMemoryOpen} onOpenChange={setIsMemoryOpen} />
    </div>
  );
};
