import type { SystemStyleObject } from '@chakra-ui/react';

import { MOTION_STAGGER_MAX } from '@/theme/motion';

/**
 * One changed digit of `CountUp mode="digits"` dropping into place.
 *
 * `motion.slow` on `overshoot`: the digit passes its resting line and settles,
 * which is what makes a balance read as *topped up* rather than retyped. Slow
 * because only the changed digits move, and they move a fraction of their own
 * height — on `base` the drop is over before the eye has found which digits
 * changed.
 *
 * The changed digits are dealt right to left, one `stagger.step` apart, the
 * units first — the same 35ms the stagger preset uses and the same cap, so a
 * long number does not make its leading digit wait. `--digit-index` is the
 * digit's position from the right; `--digit-delay` is the caller's `delayMs`.
 *
 * `inline-block`, because `translate` does nothing to an inline box.
 *
 * Under reduced motion the new digits fade in where they stand, all at once:
 * the number changing is the information, the drop and the deal are not.
 */
export const digitIn: SystemStyleObject = {
  display: 'inline-block',
  // A space from the formatter ("1,250 credits") is its own box; without
  // `pre` it would collapse to nothing inside it.
  whiteSpace: 'pre',
  '--stagger-max': String(MOTION_STAGGER_MAX),
  animationName: 'digit-in',
  animationDuration: 'motion.slow',
  animationTimingFunction: 'overshoot',
  animationFillMode: 'both',
  animationDelay:
    'calc(var(--digit-delay, 0ms) + min(var(--digit-index, 0), var(--stagger-max)) * var(--chakra-durations-motion-stagger-step))',
  _motionReduce: {
    animationName: 'fade-in',
    animationTimingFunction: 'standard',
    animationDelay: 'var(--digit-delay, 0ms)',
  },
};

/** A digit that did not change: laid out like the others, never animated. */
export const digitStill: SystemStyleObject = {
  display: 'inline-block',
  whiteSpace: 'pre',
};
