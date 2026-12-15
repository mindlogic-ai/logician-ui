import type { ReactNode } from 'react';
import type { BoxProps } from '@chakra-ui/react';

export interface ContentSwapProps extends Omit<
  BoxProps,
  'scale' | 'translate'
> {
  /** Whether the content is still loading. While `true`, `fallback` shows. */
  loading: boolean;
  /**
   * What to show while loading — usually the app's own skeleton for this
   * content. ContentSwap does not draw one.
   */
  fallback: ReactNode;
  /** The content, rendered once `loading` is `false`. */
  children?: ReactNode;
}
