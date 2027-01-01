import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The badge growing out of its host toward the corner. `overshoot`, like the
 * Switch thumb: over a few pixels it is the one curve that still reads. The
 * travel is mirrored in RTL, where the corner is on the other side.
 */
export const badgePop = {
  '--badge-pop-x': '-50%',
  _rtl: { '--badge-pop-x': '50%' },
  animationName: 'badge-pop',
  animationDuration: 'motion.base',
  animationTimingFunction: 'overshoot',
  _motionReduce: { animationName: 'none' },
} satisfies SystemStyleObject;
