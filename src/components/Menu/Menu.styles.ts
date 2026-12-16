import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * Which way the recipe slides the content in for each side of the trigger it
 * opens on — copied from Chakra's `slide-fade-in` / `slide-fade-out`, which
 * Menu's, Combobox's and Select's recipes all name.
 */
const SLIDE = {
  top: { in: 'slide-from-bottom', out: 'slide-to-bottom' },
  bottom: { in: 'slide-from-top', out: 'slide-to-top' },
  left: { in: 'slide-from-right', out: 'slide-to-right' },
  right: { in: 'slide-from-left', out: 'slide-to-left' },
} as const;

type Side = keyof typeof SLIDE;
const SIDES = Object.keys(SLIDE) as Side[];

const perPlacement = (name: (side: Side) => string) =>
  Object.fromEntries(
    SIDES.map((side) => [
      `&[data-placement^=${side}]`,
      { animationName: name(side) },
    ])
  );

/**
 * A popup anchored to its trigger grows out of it: the recipe's slide and fade,
 * plus a `.95 → 1` scale around `--transform-origin`, the point on the content
 * nearest the trigger (Ark computes it and sets it on the positioner, and the
 * content inherits it).
 *
 * ## Why the animation names are restated
 *
 * The scale has to be a *third* animation beside the recipe's two, because the
 * recipe's `animation-name` is a list (`slide-from-top, fade-in`) and CSS has
 * no way to append to a list — a style that names `scale-in` on its own
 * replaces the slide and the fade. So the list is written out in full, per
 * placement, exactly as the recipe has it with `scale-in` / `scale-out` on the
 * end. The three keyframes move three different properties (`translate`,
 * `opacity`, `scale`), which the individual transform properties compose
 * rather than override, so the slide and the scale both play at once.
 *
 * The clock is untouched: `animation-duration` is one value, and one value
 * applies to every name in the list, so `presence-anchored` (200 / 100ms)
 * still times all three. Popover needs none of this — its recipe already
 * scales from `--transform-origin` (`scale-fade-in`), which is the movement
 * this gives Menu, Combobox and Select. Tooltip stays on its plain fade.
 *
 * ## Why the reduced-motion branch is restated too
 *
 * `presence-anchored` already swaps in a plain fade under reduced motion, but
 * its selector is `[data-state=open]` and these are
 * `[data-state=open][data-placement^=…]` — one attribute more specific, so
 * they would beat it and keep the slide and the scale playing for someone who
 * asked the OS for no motion. The branch below has the same specificity as the
 * rules it overrides and comes after them.
 */
export const growFromTrigger: SystemStyleObject = {
  transformOrigin: 'var(--transform-origin)',
  _open: perPlacement((side) => `${SLIDE[side].in}, fade-in, scale-in`),
  _closed: perPlacement((side) => `${SLIDE[side].out}, fade-out, scale-out`),
  _motionReduce: {
    _open: { '&[data-placement]': { animationName: 'fade-in' } },
    _closed: { '&[data-placement]': { animationName: 'fade-out' } },
  },
};
