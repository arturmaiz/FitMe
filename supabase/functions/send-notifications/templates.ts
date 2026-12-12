import type { NotificationChoice } from '@hayde/domain';

/** What the service worker shows. `url` is an in-app path it opens on tap. */
export interface PushMessage {
  title: string;
  body: string;
  url: string;
  /** Replaces an earlier notification with the same tag on the device. */
  tag: string;
}

interface Copy {
  title: string;
  body: string;
}

/** A stable pick from the variants, so a retry never changes the wording. */
const pick = <T>(variants: readonly T[], seed: string): T => {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const variant = variants[hash % variants.length];
  if (variant === undefined) throw new Error('No template variants');
  return variant;
};

const INACTIVITY: Record<3 | 7 | 14, readonly Copy[]> = {
  3: [
    {
      title: 'Your next session is ready',
      body: 'Three days off is plenty of rest. Pick it up today?',
    },
    {
      title: 'Ready when you are',
      body: 'Your plan has today covered. Even a short session keeps the streak alive.',
    },
    {
      title: 'A quick one today?',
      body: "It's been a few days. Your plan's next session is waiting.",
    },
  ],
  7: [
    {
      title: "Let's get you moving again",
      body: 'A week away is fine. Start with the next session at an easy pace.',
    },
    {
      title: 'Your plan missed you',
      body: 'One session this week gets the momentum back. Tap to see it.',
    },
  ],
  14: [
    {
      title: 'Welcome back, no pressure',
      body: 'Ease in with your next session and keep it light. Your plan still protects what it did.',
    },
    {
      title: 'Start small today',
      body: 'Two weeks off? Do the warm-up and one exercise. That counts.',
    },
  ],
};

const RECAP: readonly ((sessions: number, minutes: number) => Copy)[] = [
  (sessions, minutes) => ({
    title: 'Your week in training',
    body: `${String(sessions)} ${sessions === 1 ? 'session' : 'sessions'}, ${String(minutes)} minutes. Nicely done.`,
  }),
  (sessions, minutes) => ({
    title: 'Week wrapped',
    body: `You trained ${String(sessions)} ${sessions === 1 ? 'time' : 'times'} for ${String(minutes)} minutes. See how it adds up.`,
  }),
];

const MILESTONE_LABEL: Record<string, (threshold: number) => string> = {
  sessions: (n) => (n === 1 ? 'your first workout' : `${String(n)} workouts`),
  minutes: (n) => `${String(Math.round(n / 60))} hours of training`,
  streak_weeks: (n) => `a ${String(n)}-week streak`,
};

/** Turns the domain's choice into the copy and link the device shows. */
export const renderMessage = (choice: NotificationChoice): PushMessage => {
  switch (choice.kind) {
    case 'plan_ready':
      return {
        ...pick<Copy>(
          [
            {
              title: 'Your new block is ready',
              body: 'Fresh exercises, same protection. Take a look before your next session.',
            },
            {
              title: 'New plan, new stimulus',
              body: 'Your next four weeks are built. See what changed.',
            },
          ],
          choice.dedupeKey,
        ),
        url: '/plan',
        tag: 'plan',
      };
    case 'milestone': {
      const label = MILESTONE_LABEL[choice.milestoneKind]?.(choice.threshold) ?? 'a new badge';
      return {
        title: 'New badge earned',
        body: `You reached ${label}. Come see it.`,
        url: '/progress',
        tag: `milestone-${choice.milestoneId}`,
      };
    }
    case 'weekly_recap':
      return {
        ...pick(RECAP, choice.dedupeKey)(choice.sessions, choice.minutes),
        url: '/progress',
        tag: 'recap',
      };
    case 'inactivity':
      return { ...pick(INACTIVITY[choice.level], choice.dedupeKey), url: '/', tag: 'nudge' };
  }
};
