import { m } from 'motion/react';
import { Fragment, useEffect, useRef } from 'react';

import { useReducedMotionPref } from '@design/motion';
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
}

const isBubble = (message: CoachMessage | undefined) =>
  message?.role === 'coach' && (message.kind === 'chat' || message.kind === 'outreach');

/**
 * The conversation, oldest first, grouped by day: chat bubbles, weekly check-ins, safety notes
 * and proposal cards under the message that made them. The reply being written streams in at
 * the end, and the view follows it down.
 */
export const CoachTimeline = ({ messages, proposals, streaming }: CoachTimelineProps) => {
  const end = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion } = useReducedMotionPref();
  const byMessage = new Map(proposals.map((proposal) => [proposal.message_id, proposal]));
  const isUserSaved =
    streaming !== null && messages.some((message) => message.id === streaming.userMessage.id);

  const streamingText = streaming?.text;
  const isStreaming = streaming !== null;
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }, [messages.length, streamingText, isStreaming, shouldReduceMotion]);

  return (
    <div
      role="log"
      aria-label={t('coach.conversation')}
      aria-live="polite"
      className="flex flex-col gap-3"
    >
      {messages.map((message, index) => {
        const previous = messages[index - 1];
        const date = new Date(message.created_at);
        const isNewDay = !previous || dayKey(new Date(previous.created_at)) !== dayKey(date);
        const proposal = byMessage.get(message.id);
        return (
          <Fragment key={message.id}>
            {isNewDay && <DayDivider date={date} />}
            {message.kind === 'checkin' ? (
              <CheckinCard content={message.content} createdAt={message.created_at} />
            ) : message.kind === 'safety' ? (
              <SafetyNote content={message.content} />
            ) : (
              <MessageBubble
                author={message.role === 'user' ? 'user' : 'coach'}
                isOutreach={message.kind === 'outreach'}
                hasAvatar={isNewDay || !isBubble(previous)}
              >
                {message.content}
              </MessageBubble>
            )}
            {proposal && <ProposalCard proposal={proposal} />}
          </Fragment>
        );
      })}

      {streaming && (
        <>
          {!isUserSaved && (
            <MessageBubble author="user">{streaming.userMessage.content}</MessageBubble>
          )}
          <MessageBubble author="coach" hasAvatar={!isBubble(messages.at(-1))}>
            {streaming.text === '' ? (
              <TypingIndicator />
            ) : (
              <>
                {streaming.text}
                <m.span
                  aria-hidden
                  className="bg-accent ml-0.5 inline-block h-4 w-0.5 translate-y-0.5"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />
              </>
            )}
          </MessageBubble>
        </>
      )}
      {/* The composer floats over the end of the list, so scroll past it. */}
      <div ref={end} className="h-px scroll-mb-72 md:scroll-mb-48" />
    </div>
  );
};
