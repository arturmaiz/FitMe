import { getExercise, type OutreachDecision } from '@hayde/domain';

const REGION_NAMES: Record<string, string> = {
  lower_back: 'lower back',
};

/** The proactive message written without the model, when no API key is set or the call fails. */
export const outreachFallback = ({ trigger, facts }: OutreachDecision): string => {
  switch (trigger) {
    case 'repeated_pain': {
      const region = String(facts['region']);
      return `I noticed you've reported pain around your ${REGION_NAMES[region] ?? region} ${String(facts['reports'])} times in the last two weeks. How does it feel today? If it keeps coming back, I can swap the moves that load it, and if it is getting worse, please get it checked by a physio.`;
    }
    case 'missed_sessions':
      return `You've missed your last ${String(facts['missed'])} planned sessions, which happens to everyone. Want me to suggest a shorter session to get back into it, or move your training days?`;
    case 'stalled_lift': {
      const name = getExercise(String(facts['exercise_id']))?.name ?? 'one of your lifts';
      return `Your ${name.toLowerCase()} has held around ${String(facts['best_kg'])} kg (estimated 1RM) for ${String(facts['weeks'])} weeks. That's normal now and then. Shall we look at sleep, recovery or a small change to how you train it?`;
    }
    case 'strong_week':
      return Number(facts['prs']) > 0
        ? `Strong week: ${String(facts['done'])} of ${String(facts['planned'])} sessions and ${String(facts['prs'])} new personal best${Number(facts['prs']) > 1 ? 's' : ''}. What felt best this week?`
        : `Strong week: you did all ${String(facts['planned'])} planned sessions. Keep that rhythm going. How is your energy?`;
  }
};

/** Facts as one line for the prompt. */
export const factsLine = (facts: Record<string, string | number>): string =>
  Object.entries(facts)
    .map(([key, value]) => `${key}=${String(value)}`)
    .join(', ');
