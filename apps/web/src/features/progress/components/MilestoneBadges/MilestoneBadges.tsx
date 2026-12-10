import { useEffect, useRef } from 'react';

import { MILESTONE_KINDS, MILESTONE_THRESHOLDS, nextMilestone } from '@hayde/domain';

import { useConfetti } from '@design/feedback/Confetti';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

import { useMarkMilestonesSeen } from '../../api/progress.queries';
import { formatDuration, tCount } from '../../utils/progressFormat';
import { BadgeTile } from './components/BadgeTile';

import type { Milestone, ProgressSummary } from '../../api/progress.api';

interface MilestoneBadgesProps {
  milestones: readonly Milestone[];
  summary: ProgressSummary;
}

/**
 * Every badge, earned or not. The server awards them; the client only marks new ones seen after
 * their reveal (with confetti) has played.
 */
export const MilestoneBadges = ({ milestones, summary }: MilestoneBadgesProps) => {
  const fireConfetti = useConfetti();
  const markSeen = useMarkMilestonesSeen();
  const unseen = milestones.filter((milestone) => milestone.seen_at === null);
  const unseenIds = unseen.map((milestone) => milestone.id).join(',');
  const revealed = useRef('');

  useEffect(() => {
    if (unseenIds === '' || revealed.current === unseenIds) return;
    revealed.current = unseenIds;
    void fireConfetti('celebrate');
    markSeen.mutate(unseenIds.split(','));
  }, [unseenIds, fireConfetti, markSeen]);

  const current = {
    sessions: summary.total_sessions,
    minutes: summary.total_minutes,
    streak_weeks: summary.best_streak_weeks,
  };
  const remaining = {
    sessions: (n: number) => tCount('progress.badges.sessionsToGo', n),
    minutes: (n: number) => t('progress.badges.toGo', { left: formatDuration(n) }),
    streak_weeks: (n: number) => tCount('progress.badges.weeksToGo', n),
  };
  const earnedCount = milestones.length;
  const totalCount = MILESTONE_KINDS.reduce(
    (sum, kind) => sum + MILESTONE_THRESHOLDS[kind].length,
    0,
  );

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h3 className="font-semibold">{t('progress.badges.title')}</h3>
        <p className="text-content-secondary text-sm">
          {t('progress.badges.count', { n: earnedCount, total: totalCount })}
        </p>
      </div>
      {MILESTONE_KINDS.map((kind) => {
        const next = nextMilestone(kind, current[kind]);
        return (
          <ul
            key={kind}
            aria-label={t(`progress.badges.kind.${kind}`)}
            className="grid grid-cols-3 gap-2 sm:grid-cols-6"
          >
            {MILESTONE_THRESHOLDS[kind].map((threshold) => {
              const earned = milestones.find(
                (milestone) => milestone.kind === kind && milestone.threshold === threshold,
              );
              return (
                <li key={threshold}>
                  <BadgeTile
                    kind={kind}
                    threshold={threshold}
                    achievedAt={earned?.achieved_at}
                    isNew={earned?.seen_at === null}
                    remaining={
                      !earned && threshold === next
                        ? remaining[kind](threshold - current[kind])
                        : undefined
                    }
                  />
                </li>
              );
            })}
          </ul>
        );
      })}
    </Card>
  );
};
