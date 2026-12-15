import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { z } from 'zod';

import { toast } from '@design/feedback/Toast';
import { ApiError } from '@shared/api/apiError';
import { queryKeys } from '@shared/api/queryKeys';
import { t, type TranslationKey } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { parseProposal, streamCoachReply } from '../api/coach.api';

import type { CoachMessage, CoachProposal, StreamingReply } from '../model/coach.types';

const messageSchema = z.object({
  id: z.string(),
  thread_id: z.string(),
  role: z.enum(['user', 'coach']),
  kind: z.enum(['chat', 'checkin', 'outreach', 'safety']),
  content: z.string(),
  trigger: z.string().nullable(),
  created_at: z.string(),
});

const eventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('message'), message: messageSchema }),
  z.object({ type: z.literal('safety'), message: messageSchema }),
  z.object({ type: z.literal('delta'), text: z.string() }),
  z.object({ type: z.literal('proposal'), proposal: z.unknown() }),
  z.object({ type: z.literal('done'), message: messageSchema }),
  z.object({ type: z.literal('error'), code: z.string() }),
]);

const ERRORS: Partial<Record<string, TranslationKey>> = {
  allowance_used: 'coach.error.allowance',
  rate_limited: 'coach.error.rateLimited',
  coach_unavailable: 'coach.error.unavailable',
  coach_refused: 'coach.error.refused',
};

/**
 * Sends a message to the coach and follows the streamed reply: the trainee's message shows at
 * once, a typing indicator holds the place until the first words arrive, then the text grows as
 * it streams. Saved messages and proposals go straight into the query cache.
 */
export const useCoachChat = () => {
  const queryClient = useQueryClient();
  const [streaming, setStreaming] = useState<StreamingReply | null>(null);
  const [stopped, setStopped] = useState<StreamingReply | null>(null);
  const active = useRef<AbortController | null>(null);

  const append = useCallback(
    (message: CoachMessage) => {
      queryClient.setQueryData<CoachMessage[]>(queryKeys.coachMessages, (list = []) =>
        list.some((item) => item.id === message.id) ? list : [...list, message],
      );
    },
    [queryClient],
  );

  /** Resolves false when nothing was sent, so the composer can keep the draft. */
  const send = useCallback(
    async (text: string): Promise<boolean> => {
      if (active.current) return false;
      const controller = new AbortController();
      active.current = controller;
      const id = crypto.randomUUID();
      const userMessage: CoachMessage = {
        id,
        thread_id: '',
        role: 'user',
        kind: 'chat',
        content: text,
        trigger: null,
        created_at: new Date().toISOString(),
      };
      setStopped(null);
      setStreaming({ userMessage, text: '' });
      haptic('tap');
      let isSaved = false;
      try {
        await streamCoachReply(
          { client_id: id, message: text },
          (raw) => {
            const parsed = eventSchema.safeParse(raw);
            if (!parsed.success) return;
            const event = parsed.data;
            if (event.type === 'message') {
              isSaved = true;
              append(event.message);
            } else if (event.type === 'safety') {
              haptic('warning');
              append(event.message);
            } else if (event.type === 'delta') {
              setStreaming((current) => current && { ...current, text: current.text + event.text });
            } else if (event.type === 'proposal') {
              const proposal = parseProposal(event.proposal);
              if (proposal) {
                queryClient.setQueryData<CoachProposal[]>(queryKeys.coachProposals, (list = []) => [
                  proposal,
                  ...list,
                ]);
              }
            } else if (event.type === 'done') {
              append(event.message);
              setStreaming(null);
            } else {
              toast.error(t(ERRORS[event.code] ?? 'coach.error.generic'));
            }
          },
          controller.signal,
        );
      } catch (error) {
        if (controller.signal.aborted) return isSaved;
        const code = error instanceof ApiError ? error.code : undefined;
        toast.error(t((code === undefined ? undefined : ERRORS[code]) ?? 'coach.error.generic'));
      } finally {
        setStreaming(null);
        active.current = null;
        void queryClient.invalidateQueries({ queryKey: queryKeys.coachUsage });
      }
      return isSaved;
    },
    [append, queryClient],
  );

  return {
    streaming,
    stopped,
    send,
    stop: () => {
      setStopped(streaming);
      active.current?.abort();
    },
  };
};
