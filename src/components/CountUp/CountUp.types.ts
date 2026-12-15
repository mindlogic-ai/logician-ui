import type { HTMLChakraProps } from '@chakra-ui/react';

export interface CountUpProps extends HTMLChakraProps<'span'> {
  /** The value to land on. */
  to: number;
  /**
   * Where the first count starts. Omit to render `to` immediately and count
   * only when it changes later.
   */
  from?: number;
  /**
   * How the new value arrives.
   *
   * - `tween` (default) — counts through every value in between.
   * - `digits` — shows the new value at once; only the digits that changed
   *   drop into place, right to left (`motion.slow` · `overshoot`). For a
   *   balance that jumps by a round amount, or a number that changes often.
   */
  mode?: 'tween' | 'digits';
  /** Count duration in `tween` mode. Defaults to `motion.slower` (700ms). */
  durationMs?: number;
  /** Delay before counting — e.g. to let a modal finish arriving. */
  delayMs?: number;
  /** Formats each intermediate value. Defaults to comma-grouped digits. */
  format?: (n: number) => string;
  /** Fires once a count settles, including under reduced motion. */
  onEnd?: () => void;
}
