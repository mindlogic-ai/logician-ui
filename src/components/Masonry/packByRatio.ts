export interface PackedLayout {
  columnWidth: number;
  /** One per item, in the items' order. All in px. */
  items: { left: number; top: number; height: number }[];
  height: number;
}

/**
 * Places items of known proportions (width / height) in a frame of the given
 * width, each under the column that is shortest so far. A ratio that is not a
 * positive number counts as 1. Appending items never moves the ones already
 * placed.
 */
export const packByRatio = (
  ratios: readonly number[],
  width: number,
  numCols: number,
  gap: number
): PackedLayout => {
  const columns = Math.max(1, Math.floor(numCols) || 1);
  const columnWidth = Math.max(0, (width - gap * (columns - 1)) / columns);
  const bottoms = Array<number>(columns).fill(0);

  const items = ratios.map((ratio) => {
    const top = Math.min(...bottoms);
    const column = bottoms.indexOf(top);
    const height = columnWidth / (ratio > 0 && ratio < Infinity ? ratio : 1);
    bottoms[column] = top + height + gap;
    return { left: column * (columnWidth + gap), top, height };
  });

  return {
    columnWidth,
    items,
    height: Math.max(0, Math.max(...bottoms) - gap),
  };
};
