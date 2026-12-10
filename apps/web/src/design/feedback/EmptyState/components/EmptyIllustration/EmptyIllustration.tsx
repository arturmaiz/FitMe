import { m } from 'motion/react';

export type IllustrationName = 'workouts' | 'goals' | 'progress' | 'injuries' | 'generic';

const FLOAT = {
  animate: { y: [0, -4, 0] },
  transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const },
};

/** Small spot illustrations drawn in code: they recolour with the theme and cost no requests. */
export const EmptyIllustration = ({ name }: { name: IllustrationName }) => (
  <svg viewBox="0 0 120 96" className="h-24 w-30" aria-hidden fill="none">
    <ellipse cx="60" cy="86" rx="34" ry="5" fill="var(--color-surface-2)" />
    <m.g {...FLOAT}>
      <rect x="22" y="14" width="76" height="62" rx="14" fill="var(--color-surface-2)" />
      <rect x="22" y="14" width="76" height="62" rx="14" stroke="var(--color-border-strong)" />
      {name === 'workouts' && (
        <g stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round">
          <path d="M42 33v26M78 33v26M34 39v14M86 39v14M42 46h36" />
        </g>
      )}
      {name === 'goals' && (
        <g stroke="var(--color-accent)" strokeWidth="4">
          <circle cx="60" cy="45" r="18" />
          <circle cx="60" cy="45" r="9" />
          <circle cx="60" cy="45" r="2" fill="var(--color-accent)" />
        </g>
      )}
      {name === 'progress' && (
        <g strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 62V28M36 62h48" stroke="var(--color-border-strong)" />
          <path d="M42 54l10-10l9 6l15-17" stroke="var(--color-accent)" />
        </g>
      )}
      {name === 'injuries' && (
        <g strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M60 62s-18-10-18-22a9 9 0 0 1 18-3a9 9 0 0 1 18 3c0 12-18 22-18 22z"
            stroke="var(--color-accent)"
          />
          <path d="M48 44h6l3-6l5 12l3-6h7" stroke="var(--color-content-muted)" strokeWidth="3" />
        </g>
      )}
      {name === 'generic' && (
        <g stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round">
          <path d="M44 38h32M44 48h24M44 58h14" />
        </g>
      )}
    </m.g>
    <m.circle
      cx="98"
      cy="18"
      r="4"
      fill="var(--color-accent)"
      animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);
