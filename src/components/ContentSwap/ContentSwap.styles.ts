import type { SystemStyleObject } from '@chakra-ui/react';

import { appearIn } from '../Appear/Appear.styles';

/**
 * The placeholder clearing the stage: a plain fade on `fast` / `standard`, the
 * house exit. It is not what the reader came for, so it gets the shortest
 * clock that still reads as leaving rather than vanishing.
 */
export const fallbackOut: SystemStyleObject = {
  animationName: 'fade-out',
  animationDuration: 'fast',
  animationTimingFunction: 'standard',
  animationFillMode: 'both',
  _motionReduce: { animationName: 'none' },
};

/**
 * The content arriving: `Appear`'s keyframe with no scale and no rise, a 3px
 * blur instead, over `motion.base` on `emphasized`.
 *
 * The blur sits on the **one container**, never on the rows inside it. It is
 * what lets twelve rows arrive as one thing rather than as twelve; per row, it
 * would be twelve filter passes per frame for the same picture.
 *
 * Reduced motion is a plain swap — no fade either. The placeholder was itself
 * a stand-in for this content, so the swap is a replacement in place, not
 * something new arriving.
 */
export const contentIn: SystemStyleObject = {
  ...appearIn,
  animationName: 'appear-in-blur',
  '--appear-blur': 'blur(3px)',
  animationTimingFunction: 'emphasized',
  _motionReduce: { animationName: 'none' },
};
