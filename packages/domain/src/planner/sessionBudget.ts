import { estimateSessionMinutes } from './estimateDuration.ts';

import type { PlanItemDraft } from '../schemas/plan.ts';

/**
 * Assembles warm-up, main and cool-down items within the session's minutes: the first `required`
 * main items always go in, the rest only while they fit. If the required work alone runs over,
 * sets come down to two and the cool-down shrinks to one item; if it runs well under, sets go up.
 */
export const fitToBudget = (
  parts: { warmup: PlanItemDraft[]; main: PlanItemDraft[]; cooldown: PlanItemDraft[] },
  minutes: number,
  required: number,
): PlanItemDraft[] => {
  const warmup = minutes < 30 ? parts.warmup.slice(0, 1) : parts.warmup.slice(0, 2);
  let cooldown = minutes < 30 ? parts.cooldown.slice(0, 1) : parts.cooldown.slice(0, 2);
  const main = parts.main.slice(0, required);
  const total = () => estimateSessionMinutes([...warmup, ...main, ...cooldown]);

  if (total() > minutes) {
    for (const item of main) item.sets = Math.min(item.sets, 2);
    cooldown = cooldown.slice(0, 1);
  }
  for (const item of parts.main.slice(required)) {
    main.push(item);
    if (total() > minutes) {
      main.pop();
      break;
    }
  }
  // Short of the time available (few safe exercises left): add a set rather than leave it unused.
  while (total() < minutes * 0.7 && main.length > 0 && main.every((item) => item.sets < 4)) {
    for (const item of main) item.sets += 1;
    if (total() > minutes) {
      for (const item of main) item.sets -= 1;
      break;
    }
  }
  return [...warmup, ...main, ...cooldown];
};
