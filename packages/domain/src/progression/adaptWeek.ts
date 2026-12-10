import { PLAN_BLOCK_WEEKS } from '../schemas/plan.ts';
import { DELOAD_WEEK, deloadItem } from './deload.ts';
import { easeItem, judgeWeek, progressItem } from './overload.ts';

import type { AdaptableItem, AdaptationSummary, ItemAdaptation, SessionWeekLog } from './types.ts';

export interface AdaptWeekInput {
  /** The week the plan is in now (1-based); the adaptation prepares `currentWeek + 1`. */
  currentWeek: number;
  isConservative: boolean;
  /** Each item with the plan session it belongs to. */
  items: readonly (AdaptableItem & { session_id: string })[];
  /** This week's logs, by plan session id. */
  logs: ReadonlyMap<string, SessionWeekLog>;
}

export type WeekAdaptation =
  | { kind: 'renew' }
  | {
      kind: 'progress' | 'deload';
      nextWeek: number;
      items: ItemAdaptation[];
      summary: AdaptationSummary;
    };

/**
 * The deterministic weekly update. Weeks 2–3 progress or ease each main item from last week's
 * logs; week 4 is a deload; after week 4 the block is over and a fresh plan replaces it. Only the
 * prescription changes, never the exercises, so a plan stays inside its safety allowlist.
 */
export const adaptWeek = (input: AdaptWeekInput): WeekAdaptation => {
  const nextWeek = input.currentWeek + 1;
  if (nextWeek > PLAN_BLOCK_WEEKS) return { kind: 'renew' };

  const summary: AdaptationSummary = { progressed: 0, held: 0, eased: 0, deload: 0 };
  const isDeload = nextWeek === DELOAD_WEEK;

  const items = input.items.map((item): ItemAdaptation => {
    const unchanged: ItemAdaptation = {
      id: item.id,
      sets: item.sets,
      reps: item.reps,
      duration_seconds: item.duration_seconds,
      distance_m: item.distance_m,
      rpe_target: item.rpe_target,
      change: null,
    };
    // Warm-ups and cool-downs stay as they are; only the main work is periodised.
    if (item.section !== 'main') return unchanged;

    if (isDeload) {
      summary.deload += 1;
      return { id: item.id, ...deloadItem(item), change: 'deload' };
    }

    const verdict = judgeWeek(item, input.logs.get(item.session_id));
    if (verdict === 'ease') {
      summary.eased += 1;
      return { id: item.id, ...easeItem(item), change: 'eased' };
    }
    if (verdict === 'progress') {
      const step = progressItem(item, input.isConservative);
      if (step) {
        summary.progressed += 1;
        return { id: item.id, ...step.next, change: step.change };
      }
    }
    summary.held += 1;
    return unchanged;
  });

  return { kind: isDeload ? 'deload' : 'progress', nextWeek, items, summary };
};
