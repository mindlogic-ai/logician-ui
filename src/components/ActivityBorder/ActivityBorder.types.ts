import type { BoxProps } from '@chakra-ui/react';

export interface ActivityBorderProps extends BoxProps {
  /**
   * Whether the work this surface stands for is still running. While `true`
   * an arc travels around the border; when it turns `false` the border goes
   * back to a plain static one.
   */
  active: boolean;
  /** Corner radius token, applied to the box and its ring. Defaults to `xl`. */
  radius?: BoxProps['borderRadius'];
}
