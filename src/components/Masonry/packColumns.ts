export interface PackedItem {
  column: number;
  /** Px from the top of the Masonry. */
  top: number;
}

/**
 * Gives each item a column and a top: under the shortest column so far, or
 * round-robin when `inTurn`. Appending items never moves the ones before them.
 */
export const packColumns = (
  heights: readonly number[],
  numCols: number,
  gap: number,
  inTurn = false
): { items: PackedItem[]; height: number } => {
  const bottoms = Array<number>(numCols).fill(0);

  const items = heights.map((height, index) => {
    const column = inTurn
      ? index % numCols
      : bottoms.indexOf(Math.min(...bottoms));
    const top = bottoms[column];
    bottoms[column] = top + height + gap;
    return { column, top };
  });

  return { items, height: Math.max(0, Math.max(...bottoms) - gap) };
};
