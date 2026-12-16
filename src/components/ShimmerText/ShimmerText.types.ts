import type { HTMLChakraProps } from '@chakra-ui/react';

export interface ShimmerTextProps extends HTMLChakraProps<'span'> {
  /**
   * Whether the highlight is sweeping. Turn it off when the work it describes
   * has finished; the text stays, in the same colour, without the sweep.
   * Defaults to `true`.
   */
  active?: boolean;
}
