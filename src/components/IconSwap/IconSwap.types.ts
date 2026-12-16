import type { ReactNode } from 'react';
import type { HTMLChakraProps } from '@chakra-ui/react';

interface IconSwapBaseProps extends Omit<
  HTMLChakraProps<'span'>,
  'rotate' | 'scale' | 'translate'
> {
  /** Which state the icon shows: `false` → `from`, `true` → `to` (or turned). */
  swapped: boolean;
  /** The icon at rest. */
  from: ReactNode;
}

export interface IconSwapRotateProps extends IconSwapBaseProps {
  /**
   * `rotate` (the default) turns the one `from` glyph in place — for pairs
   * that are rotations of each other, like `+` → `×`.
   */
  mode?: 'rotate';
  /** Degrees to turn when swapped. Defaults to 135 (`+` lands as `×`). */
  angle?: number;
  to?: never;
}

export interface IconSwapCrossfadeProps extends IconSwapBaseProps {
  /**
   * `crossfade` swaps `from` for a different glyph `to` — for pairs that are
   * not rotations, like copy → check.
   */
  mode: 'crossfade';
  /** The icon shown when `swapped`. */
  to: ReactNode;
  angle?: never;
}

export type IconSwapProps = IconSwapRotateProps | IconSwapCrossfadeProps;
