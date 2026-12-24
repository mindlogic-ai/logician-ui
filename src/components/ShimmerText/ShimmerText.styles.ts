import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * Text in `fg.subtle`, with a highlight band in `fg.placeholder` crossing it.
 *
 * Both colours are role tokens, so a tenant theme and dark mode follow. The
 * band is *lighter* text rather than a white glare, and it is
 * `fg.placeholder` because that is a token the contrast audit already holds to
 * 4.5:1 as text: the glyphs under the band stay readable at every frame of the
 * loop, not only between passes.
 */
const shimmerColours: SystemStyleObject = {
  '--shimmer-base': 'colors.fg.subtle',
  '--shimmer-band': 'colors.fg.placeholder',
};

/**
 * The resting state — inactive, or reduced motion: plain text in the base
 * colour, so switching `active` off never changes the colour the text was
 * already read in.
 */
export const shimmerStill: SystemStyleObject = {
  ...shimmerColours,
  color: 'var(--shimmer-base)',
};

/**
 * The sweep.
 *
 * `background-clip: text` with transparent glyphs, and the gradient's position
 * animated — no extra node, no pseudo-element, and nothing that re-lays out
 * the text. 250% wide so the band is off the glyphs at both ends of a cycle
 * and the loop has a moment of plain text between passes.
 *
 * `motion.loop.sweep` (1800ms) on `linear`, the same period and curve as every
 * other crossing in the library: a seamless loop must not ease, or the eye
 * catches a stutter at the seam.
 *
 * Under reduced motion the loop stops and the text is plain. Unlike a spinner,
 * this is not the signal: the words say what is happening ("검색 중"), and the
 * sweep only says it is still happening, which the words already imply.
 */
export const shimmerSweep: SystemStyleObject = {
  ...shimmerColours,
  color: 'transparent',
  backgroundImage:
    'linear-gradient(90deg, var(--shimmer-base) 0%, var(--shimmer-base) 40%, var(--shimmer-band) 50%, var(--shimmer-base) 60%, var(--shimmer-base) 100%)',
  backgroundSize: '250% 100%',
  // Emotion adds the `-webkit-` prefix Safari still needs for `text`.
  backgroundClip: 'text',
  animationName: 'shimmer-sweep',
  animationDuration: 'motion.loop.sweep',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
  _motionReduce: {
    animation: 'none',
    backgroundImage: 'none',
    color: 'var(--shimmer-base)',
  },
};
