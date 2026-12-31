export interface PackedItem {
  column: number;
  /** Px from the top of the Masonry. */
  top: number;
}

/**
 * Columns this close, in px, are equally short and the first one wins. The
 * browser rounds the height of equal items differently in the last fraction.
 */
const SAME_HEIGHT = 1;

/**
 * Gives each item a column and a top: under the shortest column so far, or
 * round-robin when `inTurn`. Appending items never moves the ones before them.
 */
export const packColumns = (
  heights: readonly number[],
  numCols: number,
  gap: number,
  inTurn = false
): PackedItem[] => {
  const bottoms = Array<number>(numCols).fill(0);

  return heights.map((height, index) => {
    const shortest = Math.min(...bottoms);
    const column = inTurn
      ? index % numCols
      : bottoms.findIndex((bottom) => bottom <= shortest + SAME_HEIGHT);
    const top = bottoms[column];
    bottoms[column] = top + height + gap;
    return { column, top };
  });
};
