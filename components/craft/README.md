# craft

Twenty-six interaction components, plus the three primitives they build on.
Kept portable on purpose.

Live demos with source: [parthmadhvani2.vercel.app/crafts](https://parthmadhvani2.vercel.app/crafts)

## Dependencies

React, [`lucide-react`](https://lucide.dev) for icons, and a two-line `cn`
helper. That is the whole list. No animation library, no headless-UI package,
no context to wire up, with one exception noted below.

```ts
// lib/cn.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
```

## Adopting one

Copy the file and the ones it imports. Each component has its own page, such as
[/crafts/sheet](https://parthmadhvani2.vercel.app/crafts/sheet), that lists them
all. Every colour resolves to a CSS custom property, so point these
at your own tokens and you are done:

| Variable                                          | Used for                   |
| ------------------------------------------------- | -------------------------- |
| `--bg`, `--bg-subtle`                             | page and recessed surfaces |
| `--surface`, `--surface-hover`                    | raised surfaces            |
| `--border`, `--border-strong`                     | hairlines and dividers     |
| `--text`, `--text-muted`, `--text-dim`            | three levels of text       |
| `--accent`, `--accent-fg`                         | selection, focus, emphasis |
| `--ease-out`, `--dur-fast`, `--dur`, `--dur-slow` | motion tokens              |

Colours are stored as raw `R G B` channels, not hex, so Tailwind's alpha
modifier works: `bg-surface/90` compiles to `rgb(var(--surface) / 0.9)`. With a
hex value in the variable the same class compiles to something invalid and
silently paints nothing.

## The components

| Component          | What it is                             | Notes                                                                            |
| ------------------ | -------------------------------------- | -------------------------------------------------------------------------------- |
| `AnimatedNumber`   | Digit-rolling counter                  | Needs `useInView`. Only changed digits move, with an optional count-up.          |
| `BrowserFrame`     | Screenshot in a chrome bar             | Needs `Squircle`. Reserves its box, so no layout shift.                          |
| `CommandMenu`      | `mod+K` palette                        | Needs `Kbd`. Set `shortcut={false}` on a second menu.                            |
| `CountField`       | Number you can step or type            | Keeps the draft, clamps on blur.                                                 |
| `CopyButton`       | Copy with confirmation                 | Blur-masked state morph.                                                         |
| `CrumbTrail`       | Breadcrumbs that wait for you          | Needs `useFrame`. What you left stays for a few seconds, then a sparrow eats it. |
| `DominoDelete`     | Hold to delete a thing and all it owns | Needs `useFrame`. Letting go stands them back up.                                |
| `Ember`            | How long it has been, as a coal        | Needs `useFrame`. Drawn by an SVG filter, no picture. Keep the words beside it.  |
| `HoldToConfirm`    | Press-and-hold destructive action      | Asymmetric timing, clip-path fill.                                               |
| `Kbd`              | Keyboard key                           | Resolves `mod` to ⌘ or Ctrl after mount.                                         |
| `LeadTable`        | Table that fills in as you read        | Sizes held from the start. Re-sorts only when asked.                             |
| `Marquee`          | Infinite ticker                        | Linear by necessity. Stops under reduced motion.                                 |
| `MiddleTruncate`   | Cuts the middle, not the end           | CSS only. Server-safe. Never starts an ending mid-word.                          |
| `ReasonButton`     | Button that explains a refusal         | `aria-disabled`, so it stays focusable.                                          |
| `Reveal`           | Scroll-triggered entrance              | Needs `useInView`. Ships visible; hides only once it can animate.                |
| `ReviewQueue`      | Approve, edit or skip drafts           | Needs `Kbd`. One key each, undo on `Z`, nothing sent until the end.              |
| `SegmentedControl` | Tab switcher                           | Clip-path colour transition.                                                     |
| `SharedCount`      | Two phones on one count                | Needs `AnimatedNumber`. Sends taps, never totals, so none are lost.              |
| `Sheet`            | Draggable bottom sheet                 | Needs `useSpring`. Momentum projection, rubber-banding.                          |
| `SpinningTop`      | Spinner that only data keeps up        | Needs `useFrame`. Falls over when nothing has arrived for `patience` ms.         |
| `SpotlightCard`    | Pointer-tracking glow                  | Needs `useSpring`. Independent X and Y springs.                                  |
| `Squircle`         | Superellipse clip                      | Derived from the equation, emits a CSS `polygon()`.                              |
| `StatusPill`       | Labelled status dot                    | Never carries meaning by colour alone.                                           |
| `ThemeToggle`      | Light/dark switch                      | Needs `useSpring`, and `themeScript` in `<head>`. Circular reveal.               |
| `TokenBucket`      | Rate limit you can see                 | Needs `useFrame`. The same sum the server does, and it says how long to wait.    |
| `UndoChip`         | Timed undo                             | Pauses on hover and focus.                                                       |
| `useFrame`         | One callback per frame                 | Stops off screen and when there is nothing to move. Used by the five drawings.   |
| `useInView`        | Runs once when seen                    | Used by `AnimatedNumber` and `Reveal`.                                           |
| `useSpring`        | Interruptible spring                   | Plus `project()` and `rubberband()` helpers.                                     |

`TooltipProvider` is the one optional context: wrap a cluster of tooltips and
the first waits out its delay while the rest open instantly.

## Why there is no animation library

CSS transitions run off the main thread, so they hold up while the browser is
busy parsing a route, which is exactly when a `requestAnimationFrame`-driven
animation starts dropping frames. The spring exists only where a gesture has to
be interruptible and carry velocity, which is the one thing CSS genuinely
cannot do. `useFrame` is for the drawings: live data moves them, so the next push
can come at any moment and has to be met from wherever they are.

Each file carries a comment explaining the principle behind its timing rather
than just what it does. The reasoning is the point; the code is the easy half.
See the [colophon](https://parthmadhvani2.vercel.app/colophon) for the full set
of decisions.

## Accessibility

Every component respects `prefers-reduced-motion` by dropping travel and
keeping opacity. Focus is never removed, only replaced. Status is never carried
by colour alone. Screen readers get final values, not mid-animation ones.

## Licence

MIT. Copy them, change them, ship them. Attribution appreciated, not required.
