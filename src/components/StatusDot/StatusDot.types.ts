import type { ReactNode } from 'react';
import type { HTMLChakraProps } from '@chakra-ui/react';

export type StatusDotTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

export type StatusDotSize = 'sm' | 'md';

/** Style props go to the outermost element: the row, or the dot on its own. */
export type StatusDotProps = Omit<HTMLChakraProps<'span'>, 'children'> & {
  /**
   * The colour of the dot. It is a colour role, not a state name: the app maps
   * its own states ("paused", "offline") to a tone.
   */
  tone: StatusDotTone;
  /**
   * 6px (`sm`) or 8px (`md`).
   * @default 'md'
   */
  size?: StatusDotSize;
  /**
   * Fade the dot in and out while something is still running. Stops under
   * reduced motion.
   * @default false
   */
  pulse?: boolean;
  /**
   * The status in words, after the dot. It inherits the text style around it.
   * Leave it out only when text next to the dot already gives the status: the
   * dot alone is hidden from assistive tech.
   */
  children?: ReactNode;
  /**
   * Show only the dot and keep `children` for screen readers.
   * @default false
   */
  hideLabel?: boolean;
};
