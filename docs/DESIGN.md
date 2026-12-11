# Hayde design system

Everything visual lives in `apps/web/src/design/`. Run `npm run dev` and open
[`/design`](http://localhost:5173/design) to see every token, primitive and motion pattern in both
themes. The route exists in development builds only and needs no sign-in.

## Identity: "Tape & chart"

Hayde is for people training around an injury, so the look comes from the physio clinic:
kinesiology tape on an anatomy chart. New UI follows the `frontend-design` skill
(`.claude/skills/frontend-design`); load it before designing a screen.

| Role         | Dark ("Night plate") | Light ("Clinic paper") | Job                                        |
| ------------ | -------------------- | ---------------------- | ------------------------------------------ |
| Page         | `#121f3d` plate blue | `#f0f6fa` cool paper   | `surface-0`; raised layers step up from it |
| Ink          | `#f5f2e8` chalk      | `#122040` navy         | `content-primary`                          |
| Tape cyan    | `#60dff4`            | `#006c9b`              | `accent`: actions, links, focus            |
| Tape pink    | `#f97ab0`            | `#bf2f77`              | `care`: **only** regions a plan protects   |
| Success/warn | green / amber        | green / amber          | status, never decoration                   |

- **Type:** one family, Archivo (self-hosted, variable weight and width). Body text at normal
  width; `type-display` (condensed 72 %, 800) for page titles and the Today headline;
  `type-title` (88 %, 700) for section and card titles; `type-figure` (condensed, tabular) for
  numbers. The scale follows the classic steps 12 · 14 · 16 · 18 · 21 · 24 · 36 · 48–72 px.
- **The one bold element:** `CareTape`, a slightly skewed strip of pink tape with torn ends that
  names what the plan works around. One per screen, and only for injuries.
- **Radii by role:** pills for chips and toggles, `rounded-lg` 10 px for small controls,
  `rounded-xl` 12 px for buttons and fields, `rounded-2xl` 16 px for cards, `rounded-3xl` 28 px
  for sheets.
- **Flat cards:** a hairline border and no shadow. Shadows are for things that float (sheets,
  dialogs, toasts, hover lift).
- **Not cards for everything:** a group of numbers is a ruled list (the Today logbook), not a grid
  of tiles.
- **No all-caps labels,** no eyebrow labels above headings, no gradient washes. Sentence case
  everywhere.

## Layout

| Folder                 | What                                                                                                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/styles/fonts.css` | Self-hosted Archivo (`@fontsource-variable/archivo`, weight and width axes).                                                                                                            |
| `app/styles/theme.css` | The CSS tokens (Tailwind `@theme static`): colour roles, activity hues, fluid type, radii, elevation, motion. Light theme overrides.                                                    |
| `design/tokens`        | TS mirror for JS (`readToken`, `activityColor`, z-index, breakpoints).                                                                                                                  |
| `design/motion`        | `DURATION`, `EASING`, `SPRING`, shared variants, `MotionProvider`, `useReducedMotionPref`.                                                                                              |
| `design/theme`         | `ThemeProvider`, `useTheme`, the circular-reveal theme switch, `applyStoredTheme`.                                                                                                      |
| `design/primitives`    | Button, Card, CareTape, Chip, Toggle, Checkbox, Tabs, Tooltip, Dialog, ConfirmDialog (+ `useConfirmDialog`), Sheet, Stepper, ProgressRing, NumberTicker, fields, PasswordStrengthMeter. |
| `design/feedback`      | Skeleton family, Toast (`Toaster`, `toast`, `toast.undo`), EmptyState, ErrorState, OfflineBanner, NavigationProgress, `useConfetti`, Spinner.                                           |
| `design/loaders`       | SplashLoader, PlanGenerationLoader, MannequinLoader.                                                                                                                                    |
| `design/transitions`   | PageTransition, SharedElement, StaggerList.                                                                                                                                             |
| `design/charts`        | visx-based LineChart, StackedBarChart, CalendarHeatmap, plus ChartCard (title, legend, table toggle), ChartTable, ChartLegend, ChartTooltip, ChartAxes.                                 |
| `design/icons`         | `Icon` (stroke icons drawn in code) and `LogoMark`.                                                                                                                                     |

`design` may import only `shared/utils`, so it never calls `t()`: every visible or accessible
string is a prop, and the caller passes `t('…')`.

## Tokens

- Use the Tailwind utilities generated from the tokens: `bg-surface-1`, `text-content-secondary`,
  `border-border`, `bg-accent`, `text-danger`, `shadow-2`, `text-activity-running`, `z-(--z-sheet)`.
  Older code still writes `bg-[var(--color-surface-1)]`; it works, but prefer the short form.
- Surfaces go 0 (page) → 3 (highest raised layer). Content is primary / secondary / muted.
- Colours are OKLCH. Dark is the default; `:root[data-theme='light']` overrides them.
- Utilities: `type-display`, `type-title`, `type-figure` (see Identity), `tabular` (tabular
  numerals for stats and timers), `glass` (blurred floating chrome), `grain` (noise for hero
  surfaces).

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

## Charts

Charts follow the `dataviz` skill; load it before adding one.

- **Colour by job.** Series identity uses `--color-chart-1…6` (`chartColor(slot)`), an order
  validated for colour-blind separation of neighbours in both themes. Activities take fixed slots
  (`activityChartColor`), so an activity keeps its colour everywhere; never cycle or reorder
  them. The `--color-activity-*` hues are for chips and icons, not charts. Magnitude uses the
  one-hue `--color-heat-1…5` ramp (`heatColor(level)`), whose anchor flips in dark mode.
- **Marks.** 2 px lines, columns at most 24 px with a 4 px rounded cap and a 2 px surface gap
  between stacked segments, dots with a 2 px surface ring, solid hairline gridlines. One y axis per
  chart: two measures get two charts.
- **Every chart has a table view** (the ChartCard toggle). Several light-mode series colours sit
  below 3:1 on white, so the table is the required relief, not an extra. Tooltips only enhance.
- **Interaction.** The whole plot is the hit target: pointer, touch and arrow keys snap to the
  nearest point or column, with an `aria-live` readout.
- **Motion.** Lines draw in (`pathLength`, skipped under reduced motion), columns grow from the
  baseline (`scaleY`). Range changes keep the previous render dimmed (`keepPreviousData`), with
  no skeleton flash.
- visx and the charts load only with the Progress route.

## Not built yet

These parts of the plan's motion spec arrive with the screens that need them: floating labels,
pull-to-refresh, swipe between exercises and the plan reveal (session cards flying into the
week).
