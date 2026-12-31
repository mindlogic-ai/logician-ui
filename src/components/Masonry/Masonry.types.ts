import { GridProps } from '@chakra-ui/react';

interface MasonryBaseProps extends Omit<GridProps, 'gap'> {
  /**
   * Gap between items (applied to both columns and rows). With `itemRatios`,
   * a spacing token or a length, not a percentage.
   * @default 4
   */
  gap?: number | string;
}

/** Heights are measured from the rendered items. */
export interface MeasuredMasonryProps extends MasonryBaseProps {
  /**
   * Number of columns. A plain number, not a responsive object: for a
   * responsive count, pass the result of `useBreakpointValue`. With
   * `itemRatios` it can also be a function of the Masonry's own width in px.
   */
  numCols: number;
  /**
   * `false` (default): each item goes into the currently shortest column, so
   * the column heights stay balanced. `true`: items are dealt round-robin
   * across the columns (item 1 → column 1, item 2 → column 2, …), so the
   * first row reads left to right. Either way the DOM order is column by
   * column, which is the order keyboard and screen-reader users get.
   * @default false
   */
  horizontalArrangement?: boolean;
  /**
   * Width / height of each child, in the same order, for items whose
   * proportions are known before they render (pictures, videos). Each item is
   * given that shape and goes into the currently shortest column. Nothing
   * moves when the content loads, appended items never move the earlier ones,
   * and the DOM order stays the children's order.
   * Null, false and non-element children are dropped before the index is
   * taken, so build `children` and `itemRatios` from the same list. A missing
   * or invalid ratio counts as 1. Nothing is placed until the Masonry's width
   * is known, so server-rendered HTML takes no height.
   */
  itemRatios?: undefined;
}

/** Heights come from `itemRatios`; the items are never measured. */
export interface RatioMasonryProps extends MasonryBaseProps {
  numCols: number | ((width: number) => number);
  itemRatios: readonly number[];
  horizontalArrangement?: undefined;
}

export type MasonryProps = MeasuredMasonryProps | RatioMasonryProps;
