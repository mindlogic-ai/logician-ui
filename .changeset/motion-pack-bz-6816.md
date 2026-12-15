---
'@mindlogic-ai/logician-ui': minor
---

Motion pack (BZ-6816). Defaults stay as they are except for four retimings.

Retimed, no API change:

- `Shake`: each swing is smaller than the last (1, .85, .6, .4, .2, .07 of
  `distance`), so it settles instead of wobbling. Same 300ms.
- `SeeMoreButton`: the chevron nudges 3px down on hover and keyboard focus
  (`fast` · `emphasized`). None under reduced motion.
- `Menu`, `Combobox` and `Select` content grows from the trigger: the recipe's
  slide and fade plus a `.95 → 1` scale around `--transform-origin`, still on
  the `presence-anchored` 200 / 100ms clock. Popover already scaled from its
  origin; Tooltip is unchanged.
- `Toast`: enters on `motion.base` · `emphasized` and leaves in `fast` ·
  `standard` (was 400ms both ways); a fade under reduced motion.

New options (off by default):

- `SwapTransition` `axis="y"` and `blur` — a line of text turning into the next.
- `CountUp` `mode="digits"` — only the changed digits drop into place.
- `Input` `onClear` — a × that dissolves the text, calls `onClear` and keeps
  focus.

New components: `ShimmerText`, `IconSwap`, `SuccessMark`, `ContentSwap`
(owns no skeleton — pass your own as `fallback`) and `ActivityBorder`. Every
new animation has a reduced-motion branch. `Appear` gains a usage example for
lines of text revealing in sequence with `staggerProps`.

Theme keyframes: `digit-in`, `clear-dissolve`, `shimmer-sweep`,
`activity-turn`, and blurred variants `appear-in-blur`, `swap-in-blur`,
`swap-out-blur`. The existing `appear-in`, `swap-in` and `swap-out` are
unchanged and still never touch `filter`.

Fixed: `CountUp` now actually honours reduced motion (shows the final value at
once, as documented). It read the setting through `useBreakpointValue`, which
never resolves `_motionReduce`; the new internal `usePrefersReducedMotion`
replaces it.
