# Hayde design system

Everything visual lives in `apps/web/src/design/`. Run `npm run dev` and open
[`/design`](http://localhost:5173/design) to see every token, primitive and motion pattern in both
themes. The route exists in development builds only and needs no sign-in.

## Layout

| Folder                 | What                                                                                                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/styles/theme.css` | The CSS tokens (Tailwind `@theme static`): colour roles, activity hues, fluid type, radii, elevation, motion. Light theme overrides.                                          |
| `design/tokens`        | TS mirror for JS (`readToken`, `activityColor`, z-index, breakpoints).                                                                                                        |
| `design/motion`        | `DURATION`, `EASING`, `SPRING`, shared variants, `MotionProvider`, `useReducedMotionPref`.                                                                                    |
| `design/theme`         | `ThemeProvider`, `useTheme`, the circular-reveal theme switch, `applyStoredTheme`.                                                                                            |
| `design/primitives`    | Button, Card, Chip, Toggle, Checkbox, Tabs, Tooltip, Dialog, ConfirmDialog (+ `useConfirmDialog`), Sheet, Stepper, ProgressRing, NumberTicker, fields, PasswordStrengthMeter. |
| `design/feedback`      | Skeleton family, Toast (`Toaster`, `toast`, `toast.undo`), EmptyState, ErrorState, OfflineBanner, NavigationProgress, `useConfetti`, Spinner.                                 |
| `design/loaders`       | SplashLoader, PlanGenerationLoader, MannequinLoader.                                                                                                                          |
| `design/transitions`   | PageTransition, SharedElement, StaggerList.                                                                                                                                   |
| `design/icons`         | `Icon` (stroke icons drawn in code) and `LogoMark`.                                                                                                                           |

`design` may import only `shared/utils`, so it never calls `t()`: every visible or accessible
string is a prop, and the caller passes `t('…')`.

## Tokens

- Use the Tailwind utilities generated from the tokens: `bg-surface-1`, `text-content-secondary`,
  `border-border`, `bg-accent`, `text-danger`, `shadow-2`, `text-activity-running`, `z-(--z-sheet)`.
  Older code still writes `bg-[var(--color-surface-1)]`; it works, but prefer the short form.
- Surfaces go 0 (page) → 3 (highest raised layer). Content is primary / secondary / muted.
- Colours are OKLCH. Dark is the default; `:root[data-theme='light']` overrides them.
- Utilities: `tabular` (tabular numerals for stats and timers), `glass` (blurred floating chrome),
  `grain` (noise for hero surfaces).

## Motion

- **Durations:** instant 100 ms, quick 180 ms, base 260 ms, slow 420 ms, hero 640 ms. Exits run at
  about 70% (`exitDuration`). Lists stagger 35 ms.
- **Easings:** standard, emphasized (slight overshoot), exit. **Springs:** snappy (controls),
  gentle (sheets, layout), bouncy (celebrations).
- **Variants:** `fade`, `fadeUp`, `slide` (direction via `custom`), `modalRise`, `pop`,
  `staggerContainer` / `staggerItem`. Use these before writing new ones.
- Components use `m.*` from `motion/react`, never `motion.*`: `MotionProvider` wraps the app in
  `LazyMotion strict` and loads the feature bundle after first paint.
- **Choreography:** enter is slower than exit; drill-downs slide, modals rise, sheets drag; route
  changes are enter-only so a slow exit never delays content.

### Only transform and opacity

Animate only `transform` and `opacity`. The documented exceptions, all compositor-friendly or
one-off:

1. SVG path draws (`pathLength` / `stroke-dashoffset`): ProgressRing, LogoMark, the Checkbox tick.
2. The theme switch's `clip-path` circle, which runs on the View Transition snapshot.
3. Colour transitions on hover and selection (`transition-colors`).

### Reduced motion

`prefers-reduced-motion` plus the in-app switch (Profile → Appearance) resolve to one value:

- Motion: `MotionConfig reducedMotion="always"` drops transform and layout animation, so every
  variant becomes a fade with no extra code.
- CSS: `<html data-reduced-motion="true">`; the `motion-reduce:` variant matches it as well as the
  OS setting. The skeleton shimmer, checkbox draw and View Transitions turn off.
- JS: `useReducedMotionPref().shouldReduceMotion` for anything else. Confetti and haptics skip.

## Patterns

- **Loading:** a skeleton shaped like the screen (`SkeletonCardList`, `SkeletonGrid`,
  `SkeletonChart`, `SkeletonWeek`), never a lone spinner for page content. Route loads show
  `NavigationProgress` after 150 ms.
- **Empty / error:** `EmptyState` (illustration + next action) and `ErrorState` (alert + retry).
- **Destructive actions:** `const { confirm, dialog } = useConfirmDialog()`, then
  `if (await confirm({...}))`. Render `{dialog}` once. No `window.confirm`.
- **Feedback:** `toast.success(...)`, `toast.undo({ message, undoLabel, onUndo })`.
- **Shared-element morphs:** wrap both ends in `<SharedElement name={`workout-${id}`}>` and navigate
  with `<Link viewTransition>`.
- **Plan generation:** `PlanGenerationLoader` takes the job's real stage from Realtime, never a
  timer.

## Not built yet

These parts of the plan's motion spec arrive with the screens that need them: floating labels,
pull-to-refresh, swipe between exercises, the rest timer, the badge reveal and streak flame,
chart animations, and the plan reveal (session cards flying into the week).
