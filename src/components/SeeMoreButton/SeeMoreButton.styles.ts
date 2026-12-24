import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * Layout only. Colours, hover/press and disabled come from the ghost Button
 * recipe (`<Button variant="ghost">`), so SeeMoreButton cannot drift from it.
 * The top hairline is structural (it separates the button from the list it
 * extends), so it is the ONLY border — Button draws 1px on every side, which
 * would put transparent borders left/right/bottom — and it survives the
 * disabled ("all shown") state, where the ghost recipe's `_disabled` would
 * otherwise turn it transparent.
 */
export const seeMoreButtonStyles = {
  alignSelf: 'stretch',
  w: '100%',
  display: 'flex',
  borderRadius: 'none',
  borderWidth: '0',
  borderTopWidth: '1px',
  borderTopColor: 'border.subtle',
  fontSize: 'subtitle',
  _disabled: { borderTopColor: 'border.subtle' },
} as const;

/**
 * The chevron nudges 3px the way it points when the button is hovered or
 * focused — a cheap, quiet promise that pressing it brings more of the list.
 *
 * Down, not sideways: this button's arrow is a down chevron (more rows arrive
 * underneath), and an arrow that moves across its own direction reads as a
 * wobble rather than a hint.
 *
 * `fast` on the house ease-out: the nudge is a reply to the pointer, so it
 * has to land before the reader's eye has left the label. Focus gets the same
 * nudge as hover so a keyboard user sees the same promise (anything shown on
 * hover is also shown on focus). Chakra's `_hover` already excludes a disabled
 * button, which is where "all shown" has nothing left to promise.
 *
 * A nested selector, so it travels in `css` rather than as a style prop — a
 * `_hover` prop here would replace the ghost recipe's hover colours.
 *
 * Under reduced motion the arrow does not move at all: the nudge carries no
 * information the label does not already say.
 */
export const seeMoreArrowNudge: SystemStyleObject = {
  '& svg': {
    transitionProperty: 'translate',
    transitionDuration: 'fast',
    transitionTimingFunction: 'emphasized',
  },
  '&:is(:hover, [data-hover], :focus-visible):not(:disabled, [data-disabled]) svg':
    { translate: '0 3px' },
  _motionReduce: {
    '& svg': { transition: 'none' },
    '&:is(:hover, [data-hover], :focus-visible):not(:disabled, [data-disabled]) svg':
      { translate: 'none' },
  },
};
