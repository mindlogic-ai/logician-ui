import { GridProps } from '@chakra-ui/react';

export interface MasonryProps extends Omit<GridProps, 'gap'> {
  /**
   * Number of columns, or a function of the Masonry's own width in px. Not a
   * responsive object: for a count that follows the viewport, pass the result
   * of `useBreakpointValue`. The function gets 0 until the width is known.
   */
  numCols: number | ((width: number) => number);
  /**
   * Gap between items (applied to both columns and rows): a token, a length or
   * a percentage of the width.
   * @default 4
   */
  gap?: number | string;
  /**
   * `false` (default): each item goes into the currently shortest column, so
   * the column heights stay balanced. `true`: items are dealt round-robin
   * across the columns (item 1 → column 1, item 2 → column 2, …), so the
   * first row reads left to right. Either way the DOM order is the children's
   * order, which is the order keyboard and screen-reader users get.
   * @default false
   */
  horizontalArrangement?: boolean;
}
