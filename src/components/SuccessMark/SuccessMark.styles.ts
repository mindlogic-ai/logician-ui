import type { SystemStyleObject } from '@chakra-ui/react';

import { appearIn } from '../Appear/Appear.styles';
import { checkmarkDraw } from '../Checkbox/Checkbox.styles';

/**
 * The mark lands like `Appear`'s stamp — from `.6` scale on `overshoot`, over
 * `motion.base` — and sharpens as it does, from a 3px blur. The blur is what
 * makes it read as *confirmed* rather than merely shown: the mark comes into
 * focus the way a result does.
 *
 * The tick inside it is then stroked on by the Checkbox's own `checkmarkDraw`,
 * one `motion.beat` later, so the same check is written the same way wherever
 * the library confirms something.
 *
 * Reduced motion comes with both halves: `appearIn` keeps only the fade (and
 * drops the blur), and `checkmarkDraw` shows the tick whole.
 */
export const successMarkIn: SystemStyleObject = {
  ...appearIn,
  animationName: 'appear-in-blur',
  '--appear-scale': '0.6',
  '--appear-blur': 'blur(3px)',
  ...checkmarkDraw,
  _motionReduce: {
    ...(appearIn._motionReduce as SystemStyleObject),
    ...(checkmarkDraw._motionReduce as SystemStyleObject),
  },
};

/**
 * The label rises a few pixels into place one beat after the mark, so the pair
 * reads as one gesture in two beats — the same rhythm `Appear`'s sequenced
 * story uses. `emphasized`, not the mark's `overshoot`: words that bounce read
 * as playful.
 */
export const successLabelIn: SystemStyleObject = {
  ...appearIn,
  '--appear-rise': '4px',
  animationTimingFunction: 'emphasized',
  animationDelay: 'motion.beat',
};

/**
 * Leaving: a plain fade on the short clock. The confirmation has been read; it
 * only has to get out of the way. A fade is not movement, so reduced motion
 * keeps it.
 */
export const successOut: SystemStyleObject = {
  animationName: 'fade-out',
  animationDuration: 'fast',
  animationTimingFunction: 'standard',
  animationFillMode: 'forwards',
  _motionReduce: { animationName: 'fade-out' },
};
