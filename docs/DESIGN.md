# Hayde design system

Everything visual lives in `apps/web/src/design` and is shown on the dev-only **`/design`** route
(`npm run dev`, then open `http://localhost:5173/design`). Build screens from these pieces; if
something is missing, add it here first, then use it.

## Tokens

CSS is the source of truth: `apps/web/src/app/styles/theme.css` (Tailwind v4 `@theme`).
`design/tokens` mirrors it in TS for canvas, charts and 3D lighting (`cssVar()`, `resolveColor()`).
Change both together.

| Group      | Tokens / utilities                                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces   | `bg-surface-0` … `bg-surface-3`, `border-border`                                                                                        |
| Content    | `text-content-primary`, `-secondary`, `-muted`                                                                                          |
| Semantic   | `accent`, `accent-strong`, `on-accent`, `success`, `warning`, `danger`, `on-danger`                                                     |
| Activities | `activity-strength`, `-running`, `-yoga`, `-pilates`, `-hiit`, `-mobility`                                                              |
| Type       | `text-display`, `text-headline`, `text-title`, `text-title-sm`, `text-body`, `text-caption` (fluid `clamp()`); `tabular-nums` for stats |
| Shape      | `rounded-sm` (8) · `md` (12) · `lg` (16) · `xl` (24) · `2xl` (32); Tailwind's 4 px spacing grid                                         |
| Elevation  | `shadow-1` … `shadow-3`, `shadow-glow` (primary CTA), `glass`, `grain`                                                                  |
| Z-index    | `z-(--z-nav)`, `--z-banner`, `--z-overlay`, `--z-modal`, `--z-toast`, `--z-tooltip`                                                     |

Colors are OKLCH. Dark is the default; `[data-theme='light']` overrides the same roles, tuned for
WCAG AA. Never hard-code a color in a component: use a role.

### Themes

`ThemeProvider` follows the system setting until the user picks System / Light / Dark (stored in
`localStorage['hayde.theme']`). A no-flash snippet in `index.html` applies it before first paint.
`ThemeToggle` reveals the new theme in a circle from the button via the View Transitions API.

## Motion

`design/motion` is the single source of truth. Don't write raw durations or curves.

| Token      | Values                                                                          |
| ---------- | ------------------------------------------------------------------------------- |
| `DURATION` | instant 100 ms · quick 180 ms · base 260 ms · slow 420 ms · hero 600 ms         |
| `EASING`   | `standard`, `emphasized` (enter), `exit`                                        |
| `SPRING`   | `snappy` (controls), `gentle` (layout, cards), `bouncy` (delight: chips, ticks) |
| `STAGGER`  | 30–40 ms between list items                                                     |
| Variants   | `fade`, `rise`, `scaleIn`, `listContainer`/`listItem`, `shake`, `page`          |

CSS mirrors them as `--duration-*`, `--ease-*` and `animate-*` utilities (overlays, tooltips,
shimmer).

**Choreography rules**

- Enter takes longer than exit.
- Motion follows space: tabs cross-fade, drill-downs slide in from the right and back from the
  left, modals rise, sheets drag.
- Animate only `transform` and `opacity`. Two deliberate exceptions, both tiny or one-off: SVG
  stroke drawing (`pathLength`: check marks, the logo, progress rings) and the theme switch's
  `clip-path` reveal on the View Transition snapshot.

**Reduced motion.** `MotionPreferenceProvider` combines `prefers-reduced-motion` with the in-app
setting (Profile → Appearance → Motion: System / Reduced / Full). When reduced, Motion drops
transforms so every variant becomes a fade, CSS animations collapse to ~0 ms
(`html[data-reduced-motion]`), number tickers jump to their value and confetti is skipped. Use
`useReducedMotionPref()` for anything custom.

## Components

| Folder        | Contents                                                                                                                                                                                                                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `primitives`  | Button (press spring, glow, magnetic, label → spinner → ✓), Card (lift + spotlight), Chip, Toggle, Checkbox (drawn tick), TextField (floating label, shake, tick), Tabs, SegmentedControl, Tooltip, Dialog, Sheet (vaul, lazy), Stepper, ProgressRing, NumberTicker, Spinner, PageHeader |
| `feedback`    | Skeleton + layout presets (Today card, plan week, library grid, chart, profile), DelayedFallback, Toaster/`toast` (sonner, undo actions), EmptyState, ErrorState, OfflineBanner, confetti (`useConfetti`)                                                                                |
| `loaders`     | SplashLoader (logo draws in), PlanGenerationLoader (driven by job stages), MannequinLoader                                                                                                                                                                                               |
| `transitions` | PageTransition, SharedElement (`layoutId` morphs), StaggerList/StaggerItem, `startViewTransition`                                                                                                                                                                                        |
| `theme`       | ThemeProvider, `useTheme`, ThemeToggle                                                                                                                                                                                                                                                   |
| `icons`       | LogoMark and code-drawn illustrations. UI glyphs come from `lucide-react` directly                                                                                                                                                                                                       |

Rules: primitives never fetch data or import features; `design` may import only `shared/utils` and
`shared/i18n`. Accessible names come from props or `t()`. Every interactive element keeps a 44 px
target.

## Loading and states

- Route chunks load inside a Suspense boundary whose fallback (`DelayedFallback`) waits 150 ms,
  so fast loads never flash a skeleton.
- Skeletons are shaped like the real layout and shimmer with a translated highlight (compositor
  only).
- Every screen designs its empty, loading, error and offline states with `EmptyState`,
  `ErrorState`, a skeleton preset and `OfflineBanner`.

## App shell

`app/layouts/AppShell`: bottom tab bar on mobile (glass, sliding active pill, icon spring, hides on
scroll down) and a sidebar from `lg`. Route content animates through `PageTransition`, with
direction worked out from the path depth. Safe-area insets are respected through `--safe-top` /
`--safe-bottom`.

## CSP notes (for Phase 10)

- The no-flash script in `index.html` needs a `script-src` hash.
- vaul and sonner inject `<style>` tags at runtime, and Motion writes inline `style` attributes, so
  `style-src` needs `'unsafe-inline'` (or nonces) for styles. Scripts stay strict.
- Confetti draws on our own canvas without a worker, so no `blob:` worker source is needed.
