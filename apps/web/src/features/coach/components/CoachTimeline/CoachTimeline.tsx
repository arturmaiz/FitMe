import { Fragment } from 'react';

import { t } from '@shared/i18n/t';

import { dayKey } from '../../utils/coachFormat';
import { CheckinCard } from '../CheckinCard';
import { DayDivider } from '../DayDivider';
import { MessageBubble } from '../MessageBubble';
import { ProposalCard } from '../ProposalCard';
import { SafetyNote } from '../SafetyNote';
import { TypingIndicator } from '../TypingIndicator';

import type { CoachMessage, CoachProposal, StreamingReply } from '../../model/coach.types';

interface CoachTimelineProps {
  messages: CoachMessage[];
  proposals: CoachProposal[];
  streaming: StreamingReply | null;
  stopped: StreamingReply | null;
  selectedId?: string | undefined;
  onEdit?: ((text: string) => void) | undefined;
  onRetry?: ((text: string) => void) | undefined;
}

export const CoachTimeline = ({
  messages,
  proposals,
  streaming,
  stopped,
  selectedId,
  onEdit,
  onRetry,
}: CoachTimelineProps) => {
  const byMessage = new Map(proposals.map((proposal) => [proposal.message_id, proposal]));
  const isUserSaved =
    streaming && messages.some((message) => message.id === streaming.userMessage.id);
  const lastQuestion = messages.findLast((message) => message.role === 'user');
  return (
    <div
      role="log"
      aria-label={t('coach.conversation')}
      aria-live="polite"
      aria-busy={Boolean(streaming)}
      className="flex flex-col gap-4"
    >
      {messages.map((message, index) => {
        const previous = messages[index - 1];
        const date = new Date(message.created_at);
        const isNewDay = previous && dayKey(new Date(previous.created_at)) !== dayKey(date);
        const proposal = byMessage.get(message.id);
        const canRetry =
          index === messages.length - 1 && message.role === 'coach' && message.kind === 'chat';
        return (
          <Fragment key={message.id}>
            {isNewDay && <DayDivider date={date} />}
            <div
              data-message-id={message.id}
              data-match={selectedId === message.id || undefined}
              className="data-match:bg-warning/10 data-match:ring-warning/40 rounded-2xl data-match:ring-4"
            >
              {message.kind === 'checkin' ? (
                <CheckinCard content={message.content} createdAt={message.created_at} />
              ) : message.kind === 'safety' ? (
                <SafetyNote content={message.content} />
              ) : (
                <MessageBubble
                  author={message.role === 'user' ? 'user' : 'coach'}
                  isOutreach={message.kind === 'outreach'}
                  onEdit={
                    message.role === 'user' && onEdit
                      ? () => {
                          onEdit(message.content);
                        }
                      : undefined
                  }
                  onRetry={
                    canRetry && lastQuestion && onRetry
                      ? () => {
                          onRetry(lastQuestion.content);
                        }
                      : undefined
                  }
                >
                  {message.content}
                </MessageBubble>
              )}
            </div>
            {proposal && <ProposalCard proposal={proposal} />}
          </Fragment>
        );
      })}
      {stopped &&
        lastQuestion?.id === stopped.userMessage.id &&
        messages.at(-1)?.role === 'user' && (
          <div>
            {stopped.text && <MessageBubble author="coach">{stopped.text}</MessageBubble>}
            <p role="status" className="text-content-muted text-sm">
              {t('coach.stopped')}
            </p>
          </div>
        )}
      {streaming && (
        <>
          {!isUserSaved && (
            <MessageBubble author="user" isStreaming>
              {streaming.userMessage.content}
            </MessageBubble>
          )}
          <MessageBubble author="coach" isStreaming>
            {streaming.text || <TypingIndicator />}
          </MessageBubble>
        </>
      )}
    </div>
  );
};
