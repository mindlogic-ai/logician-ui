import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The ring itself, common to every state: a pseudo-element covering the box,
 * padded by the ring width and masked down to that padding — so only a
 * `--activity-ring`-wide band around the edge shows, whatever the content.
 *
 * A mask rather than an inner box with its own background: nothing inside
 * needs to know what colour the surface under it is, and the children sit
 * directly in the component's box.
 *
 * `pointer-events: none`, so the ring never takes a click meant for the
 * content at its edge.
 */
const ring: SystemStyleObject = {
  position: 'relative',
  '--activity-ring': '1.5px',
  _before: {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    padding: 'var(--activity-ring)',
    pointerEvents: 'none',
    // The prefixed shorthand plus both composite spellings is the form every
    // current engine reads: `xor` for older WebKit, `exclude` for the rest.
    // Not the standard `mask` shorthand — Emotion would mirror it into a
    // `-webkit-mask` carrying `exclude`, which older WebKit drops whole.
    WebkitMask:
      'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  },
};

/** Not running: an ordinary static border in `border.subtle`. */
export const activityIdle: SystemStyleObject = {
  ...ring,
  _before: { ...(ring._before as SystemStyleObject), bg: 'border.subtle' },
};

/**
 * Running, where the angle cannot be animated (no `@property` support, or
 * before the registration effect has run): a static ring in the secondary
 * colour. It still says "this one is different" — just without the motion.
 */
export const activityStatic: SystemStyleObject = {
  ...ring,
  _before: { ...(ring._before as SystemStyleObject), bg: 'secondary.fg' },
};

/**
 * Running: a short bright arc of the secondary palette travelling around a
 * `border.subtle` ring — the one showpiece in the motion pack, kept because it
 * carries a state ("still working") that is readable at a glance from across
 * the screen or in a tab the reader comes back to.
 *
 * The arc is a conic gradient whose start angle, `--activity-angle`, turns
 * through `activity-turn`. A gradient cannot be interpolated, but a registered
 * `<angle>` can, so the gradient is re-drawn each frame at a new angle.
 *
 * One and a half `motion.loop.sweep`s per turn (2.7s). A sweep is one crossing
 * of a container; a ring travels its whole perimeter, which is longer, so at a
 * single sweep the arc races. Linear, as every seamless loop is.
 *
 * Under reduced motion it holds still in the secondary colour — the same
 * picture as `activityStatic`.
 */
export const activityRunning: SystemStyleObject = {
  ...ring,
  _before: {
    ...(ring._before as SystemStyleObject),
    backgroundImage:
      'conic-gradient(from var(--activity-angle), {colors.border.subtle} 0deg, {colors.border.subtle} 250deg, {colors.secondary.border} 300deg, {colors.secondary.fg} 330deg, {colors.border.subtle} 360deg)',
    animationName: 'activity-turn',
    animationDuration: 'calc(var(--chakra-durations-motion-loop-sweep) * 1.5)',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  _motionReduce: {
    _before: {
      animation: 'none',
      backgroundImage: 'none',
      bg: 'secondary.fg',
    },
  },
};
