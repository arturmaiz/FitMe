import { AnimatePresence, m } from 'motion/react';
import { type MouseEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { useConfetti } from '@design/feedback/Confetti';
import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { fadeUp, SPRING, staggerContainer } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t, type TranslationKey } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useDecideProposal } from '../../api/coach.queries';
import { DiffLine } from './components/DiffLine';

import type { CoachProposal } from '../../model/coach.types';

const VISIBLE_LINES = 4;

const OUTCOME: Record<
  Exclude<CoachProposal['status'], 'pending'>,
  { icon: 'check' | 'close' | 'info'; label: TranslationKey }
> = {
  approved: { icon: 'check', label: 'coach.proposal.approved' },
  rejected: { icon: 'close', label: 'coach.proposal.rejected' },
  expired: { icon: 'info', label: 'coach.proposal.expired' },
};

/**
 * A plan change the coach proposed: why, what changes (before and after), and the trainee's
 * choice. Approving re-checks the change on the server; the button morphs to a check, confetti
 * fires, and the card settles into its outcome.
 */
export const ProposalCard = ({ proposal }: { proposal: CoachProposal }) => {
  const decide = useDecideProposal();
  const confetti = useConfetti();
  const navigate = useNavigate();
  const [isApproved, setIsApproved] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const lines = isExpanded ? proposal.diff : proposal.diff.slice(0, VISIBLE_LINES);
  const more = proposal.diff.length - VISIBLE_LINES;
  const isPending = proposal.status === 'pending' && !isApproved;

  const approve = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    decide.mutate(
      { id: proposal.id, decision: 'approve' },
      {
        onSuccess: (result) => {
          if (result.status !== 'approved') {
            haptic('warning');
            return;
          }
          haptic('success');
          setIsApproved(true);
          void confetti('celebrate', {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: rect.top / window.innerHeight,
          });
          if (result.job_id) {
            const jobId = result.job_id;
            window.setTimeout(() => void navigate(`/plan/building/${jobId}`), 700);
          }
        },
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      },
    );
  };

  const outcome = proposal.status === 'pending' ? null : OUTCOME[proposal.status];

  return (
    <m.article
      layout
      variants={fadeUp}
      initial="initial"
      animate="enter"
      transition={SPRING.gentle}
      aria-label={t('coach.proposal.title')}
      className="proposal-surface bg-surface-1 border-border shadow-1 max-w-xl overflow-hidden rounded-3xl border p-4 sm:p-5"
    >
      <header className="mb-2 flex items-center gap-2">
        <span className="bg-accent/10 text-accent grid size-9 place-items-center rounded-xl">
          <Icon name="calendar" size={19} />
        </span>
        <h3 className="type-title text-lg">{t('coach.proposal.title')}</h3>
      </header>
      <p className="text-content-secondary text-sm leading-relaxed">{proposal.reason}</p>

      {proposal.kind === 'rebuild_block' ? (
        <p className="border-border mt-3 border-t pt-3 text-sm">{t('coach.proposal.rebuild')}</p>
      ) : (
        <m.ul variants={staggerContainer} initial="initial" animate="enter" className="mt-2">
          {lines.map((diff, index) => (
            <DiffLine key={`${diff.session_title}-${String(index)}`} diff={diff} />
          ))}
          {more > 0 && (
            <li className="border-border border-t text-sm">
              <button
                type="button"
                className="hover:bg-surface-2 min-h-11 w-full rounded-xl font-medium"
                aria-expanded={isExpanded}
                onClick={() => {
                  setIsExpanded((value) => !value);
                }}
              >
                {isExpanded ? t('coach.showLess') : t('coach.proposal.more', { n: more })}
              </button>
            </li>
          )}
        </m.ul>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {isPending ? (
          <m.div
            key="actions"
            variants={fadeUp}
            initial="initial"
            animate="enter"
            exit="exit"
            className="border-border mt-3 grid grid-cols-2 gap-2 border-t pt-3"
          >
            <Button
              variant="secondary"
              isLoading={decide.isPending && decide.variables.decision === 'reject'}
              disabled={decide.isPending}
              onClick={() => {
                haptic('tap');
                decide.mutate(
                  { id: proposal.id, decision: 'reject' },
                  { onError: (error) => toast.error(errorMessage(error)) },
                );
              }}
            >
              {t('coach.proposal.reject')}
            </Button>
            <Button
              disabled={decide.isPending}
              isLoading={decide.isPending && decide.variables.decision === 'approve'}
              isSuccess={isApproved}
              onClick={approve}
            >
              {t('coach.proposal.approve')}
            </Button>
          </m.div>
        ) : (
          <m.p
            key="outcome"
            variants={fadeUp}
            initial="initial"
            animate="enter"
            className="border-border mt-4 flex items-center gap-2 border-t pt-3 text-sm"
            aria-live="polite"
          >
            <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={SPRING.bouncy}>
              <Icon
                name={(outcome ?? OUTCOME.approved).icon}
                size={18}
                className={proposal.status === 'expired' ? 'text-content-muted' : 'text-accent'}
              />
            </m.span>
            <span className="flex-1">{t((outcome ?? OUTCOME.approved).label)}</span>
            {(isApproved || proposal.status === 'approved') && (
              <Link
                to="/plan"
                className="text-accent inline-flex min-h-11 items-center gap-1 font-semibold"
              >
                {t('coach.proposal.seePlan')}
                <Icon name="chevronRight" size={16} />
              </Link>
            )}
          </m.p>
        )}
      </AnimatePresence>
    </m.article>
  );
};
