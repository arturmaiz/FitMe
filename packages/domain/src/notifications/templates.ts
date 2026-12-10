import type { MilestoneKind } from '../progress/milestones.ts';
import type { NotificationMessage } from './schedule.ts';

/**
 * Push notification copy. It is rendered on the server, so like the exercise catalog it is
 * English content here rather than `t()` strings; it is localized together with the catalog.
 */
export interface RenderedNotification {
  title: string;
  body: string;
  /** Same-origin path the notification opens. */
  url: string;
  /** A newer notification with the same tag replaces the older one on the device. */
  tag: string;
}

interface Template {
  title: string;
  body: string;
}

const INACTIVITY: Record<'short' | 'week' | 'return', readonly Template[]> = {
  short: [
    {
      title: 'Ready when you are',
      body: 'It has been {days} days. A short session keeps the rhythm going.',
    },
    {
      title: 'Your plan misses you',
      body: 'Your next session is waiting, and it fits your time and your body.',
    },
    { title: 'Quick one today?', body: 'Even 20 minutes counts. Your next session is ready.' },
  ],
  week: [
    {
      title: 'A week off is fine',
      body: 'Pick up where you left off: your plan has kept your place.',
    },
    {
      title: 'Back at it?',
      body: 'It has been a week. Start with an easy session and see how it feels.',
    },
  ],
  return: [
    {
      title: 'Welcome back, whenever you’re ready',
      body: 'No catching up needed. Start with a gentle session at an easy effort.',
    },
    {
      title: 'Fresh start?',
      body: 'Two weeks away is nothing. Ease back in with a short, easy session.',
    },
  ],
};

const RECAP: readonly Template[] = [
  { title: 'Your week in training', body: '{sessions} and {minutes} this week. Nice work.' },
  { title: 'Week done', body: 'You trained {sessions} for {minutes}. See how it adds up.' },
];

const MILESTONE: Record<MilestoneKind, readonly Template[]> = {
  sessions: [
    {
      title: 'New badge: {threshold} workouts',
      body: 'Every one of them counted. Tap to see your badges.',
    },
    {
      title: '{threshold} workouts done',
      body: 'That is a habit forming. Your new badge is waiting.',
    },
  ],
  minutes: [
    {
      title: 'New badge: {hours} hours trained',
      body: 'Time well spent. Tap to see your progress.',
    },
  ],
  streak_weeks: [
    {
      title: '{threshold}-week streak',
      body: 'You have trained every week for {threshold} weeks. Keep it rolling.',
    },
  ],
};

const PLAN_READY: readonly Template[] = [
  {
    title: 'Your new plan is ready',
    body: 'A fresh block, built around your goal and your injuries. Take a look.',
  },
  { title: 'New training block', body: 'Your last block is done and the next one is ready.' },
];

/** A stable variant per message, so a retried send never changes its wording. */
const pick = (templates: readonly Template[], seed: string): Template => {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 16777619);
  }
  const template = templates[Math.abs(hash) % templates.length];
  if (!template) throw new Error('Empty notification template list');
  return template;
};

const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

const formatMinutes = (minutes: number): string =>
  minutes >= 90
    ? plural(Math.round(minutes / 6) / 10, 'hour', 'hours')
    : plural(minutes, 'minute', 'minutes');

/** Renders a planned notification; `seed` (its dedupe key) chooses the wording. */
export const renderNotification = (
  message: NotificationMessage,
  seed: string,
): RenderedNotification => {
  const render = (templates: readonly Template[], values: Record<string, string | number>) => {
    const template = pick(templates, seed);
    return { title: fill(template.title, values), body: fill(template.body, values) };
  };
  switch (message.type) {
    case 'inactivity': {
      const group = message.days >= 14 ? 'return' : message.days >= 7 ? 'week' : 'short';
      return { ...render(INACTIVITY[group], { days: message.days }), url: '/', tag: 'inactivity' };
    }
    case 'weekly_recap':
      return {
        ...render(RECAP, {
          sessions: plural(message.sessions, 'session', 'sessions'),
          minutes: formatMinutes(message.minutes),
        }),
        url: '/progress',
        tag: 'weekly_recap',
      };
    case 'milestone':
      return {
        ...render(MILESTONE[message.kind], {
          threshold: message.threshold,
          hours: Math.round(message.threshold / 60),
        }),
        url: '/progress',
        tag: `milestone:${message.kind}`,
      };
    case 'plan_ready':
      return { ...render(PLAN_READY, {}), url: '/plan', tag: 'plan_ready' };
  }
};
