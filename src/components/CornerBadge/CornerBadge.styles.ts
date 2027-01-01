import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The badge growing out of its host toward the corner. `overshoot`, like the
 * Switch thumb: over a few pixels it is the one curve that still reads. The
 * travel is mirrored in RTL, where the corner is on the other side.
 */
export const badgePop = {
  '--badge-pop-x': '-50%',
  _rtl: { '--badge-pop-x': '50%' },
  // `_motionSafe`, not a `_motionReduce` reset: a caller's own `_motionReduce`
  // prop would replace the reset and bring the motion back.
  _motionSafe: {
    animationName: 'badge-pop',
    animationDuration: 'motion.base',
    animationTimingFunction: 'overshoot',
  },
} satisfies SystemStyleObject;
