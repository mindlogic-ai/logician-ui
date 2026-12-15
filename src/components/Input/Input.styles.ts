import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The text of an `Input` dissolving when its × is pressed — loosening,
 * drifting right, blurring and fading — before `onClear` empties it.
 *
 * `fast` on `standard`: an exit, and the house exit is the short clock. The
 * reader has already decided to throw the text away; the dissolve only has to
 * say where it went, not ask to be watched. `forwards` holds the last frame
 * until the value is actually gone, so the text cannot flash back for a frame
 * between the end of the animation and the re-render.
 *
 * Gated on `data-clearing`, which `Input` sets for exactly this long. Under
 * reduced motion the blur, the tracking and the drift go to zero and only the
 * fade is left.
 */
export const clearDissolve: SystemStyleObject = {
  '&[data-clearing]': {
    '--clear-ink': 'colors.fg.default',
    animationName: 'clear-dissolve',
    animationDuration: 'fast',
    animationTimingFunction: 'standard',
    animationFillMode: 'forwards',
  },
  _motionReduce: {
    '&[data-clearing]': {
      '--clear-blur': '0px',
      '--clear-tracking': '0em',
      '--clear-drift': '0px',
    },
  },
};

/**
 * The × while the field is empty: still in the layout, so the text does not
 * reflow when the first character is typed and the button appears, but
 * invisible and out of the tab order.
 */
export const clearButtonHidden: SystemStyleObject = {
  visibility: 'hidden',
};
