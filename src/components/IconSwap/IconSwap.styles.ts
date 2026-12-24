import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * `rotate` mode: one glyph turned in place — `+` lands as `×` at 135°.
 *
 * One glyph rather than two crossfading, because a plus *is* a cross turned an
 * eighth; drawing it twice and fading between them shows two half-transparent
 * icons for the middle of the transition, which reads as a rendering glitch.
 * `motion.base` on `emphasized` through the `travel` preset's clock — the
 * glyph is moving to a new position — and the angle is a custom property so a
 * caller with a different pair (a chevron, 180°) does not need a second
 * component.
 *
 * Under reduced motion the glyph snaps to its angle: the swap is the
 * information, the turn is not.
 */
export const iconRotate: SystemStyleObject = {
  display: 'inline-flex',
  transitionProperty: 'rotate',
  transitionDuration: 'motion.base',
  transitionTimingFunction: 'emphasized',
  '&[data-swapped]': { rotate: 'var(--icon-swap-angle, 135deg)' },
  _motionReduce: { transitionDuration: 'motion.instant' },
};

/**
 * `crossfade` mode: two different glyphs (copy → check) sharing one cell, the
 * outgoing one shrinking away while the incoming one grows in.
 *
 * Each glyph takes the clock of where it is *going*, so the house asymmetry
 * falls out of plain transitions: the glyph arriving runs `motion.base` on
 * `emphasized`, the glyph leaving runs `fast` on `standard` — half, and gone
 * before the new one has to be read.
 *
 * Both glyphs stay mounted in one grid cell so the button never changes size
 * between them. Under reduced motion they swap instantly.
 */
export const iconCrossfadeGlyph: SystemStyleObject = {
  gridArea: '1 / 1',
  display: 'inline-flex',
  transitionProperty: 'opacity, scale',
  transitionDuration: 'motion.base',
  transitionTimingFunction: 'emphasized',
  '&[data-hidden]': {
    opacity: 0,
    scale: '0.6',
    transitionDuration: 'fast',
    transitionTimingFunction: 'standard',
  },
  _motionReduce: {
    transitionDuration: 'motion.instant',
    '&[data-hidden]': { transitionDuration: 'motion.instant' },
  },
};

export const iconCrossfadeCell: SystemStyleObject = {
  display: 'inline-grid',
  placeItems: 'center',
};
