import {
  Children,
  isValidElement,
  PropsWithChildren,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { Box, Grid } from '@chakra-ui/react';

import { MasonryProps } from './Masonry.types';
import { packColumns } from './packColumns';

interface Measured {
  width: number;
  gap: number;
  /** By item key, so a filtered or reordered list keeps what it knows. */
  heights: Record<string, number>;
}

const isSame = (a: Measured | null, b: Measured) => {
  const keys = Object.keys(b.heights);
  return (
    a !== null &&
    a.width === b.width &&
    a.gap === b.gap &&
    keys.length === Object.keys(a.heights).length &&
    keys.every((key) => a.heights[key] === b.heights[key])
  );
};

/**
 * The computed height, because it keeps fractions of a px (`offsetHeight`
 * rounds) and ignores the scale of an opening popover (a bounding box does not).
 */
const heightOf = (element: HTMLElement | null) =>
  element ? parseFloat(getComputedStyle(element).height) || 0 : 0;

export const Masonry = ({
  children,
  numCols = 3,
  gap = 4,
  horizontalArrangement = false,
  ...rest
}: PropsWithChildren<MasonryProps>) => {
  const items = Children.toArray(children).filter(isValidElement);
  const keys = items.map(({ key }) => String(key));
  const keyList = JSON.stringify(keys);

  const widthRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const gridRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);

  const measure = () => {
    const grid = gridRef.current;
    const width = widthRef.current?.offsetWidth;
    // Hidden (a closed popover, a tab panel) everything reads 0. Placing by
    // that would reshuffle the items when they are shown.
    if (!grid || !width) return;
    const { rowGap } = getComputedStyle(grid);
    const gapValue = parseFloat(rowGap) || 0;
    const next: Measured = {
      width,
      gap: rowGap.endsWith('%') ? (gapValue / 100) * width : gapValue,
      heights: Object.fromEntries(
        keys.map((key) => [key, heightOf(itemRefs.current[key])])
      ),
    };
    setMeasured((current) => (isSame(current, next) ? current : next));
  };
  const measureRef = useRef(measure);

  // After every render and before its paint, so a new item or a new column
  // count is never seen unplaced.
  useLayoutEffect(() => {
    measureRef.current = measure;
    measure();
  });

  useLayoutEffect(() => {
    // The observer runs after layout and before paint. `flushSync` keeps the
    // new places in that same frame: when a popover opens, its first visible
    // frame is already the final one.
    const observer = new ResizeObserver(() =>
      flushSync(() => measureRef.current())
    );
    if (widthRef.current) observer.observe(widthRef.current);
    Object.values(itemRefs.current).forEach(
      (item) => item && observer.observe(item)
    );
    return () => observer.disconnect();
  }, [keyList]);

  const wanted =
    typeof numCols === 'function' ? numCols(measured?.width ?? 0) : numCols;
  const columns = Math.max(1, Math.floor(wanted) || 1);
  const layout =
    measured &&
    packColumns(
      keys.map((key) => measured.heights[key] ?? 0),
      columns,
      measured.gap,
      horizontalArrangement
    );

  return (
    <Grid
      ref={gridRef}
      width="full"
      templateColumns={`repeat(${columns}, 1fr)`}
      gap={gap}
      alignItems="start"
      {...rest}
    >
      {items.map((child, index) => (
        // Once measured, every item sits in the first row of its column, pushed
        // down by its margin. They stay in flow, so the grid keeps its own
        // width, height, gaps and direction. Until then, as in server-rendered
        // HTML, it is a plain grid.
        <Box
          key={child.key}
          style={
            layout
              ? {
                  gridColumn: layout[index].column + 1,
                  gridRow: 1,
                  marginTop: layout[index].top,
                }
              : undefined
          }
        >
          <Box
            ref={(element: HTMLDivElement | null) => {
              if (element) itemRefs.current[keys[index]] = element;
              else delete itemRefs.current[keys[index]];
            }}
            // Counts the margins of what is inside.
            display="flow-root"
          >
            {child}
          </Box>
        </Box>
      ))}
      {/* Watched for the width. Not the grid itself, whose height follows the
          items, and one level above the measured boxes: either would make the
          observer loop. */}
      <Box
        ref={widthRef}
        aria-hidden
        height={0}
        justifySelf="stretch"
        // Out of the plain grid, where it would take a row and its gap.
        style={
          layout
            ? { gridColumn: '1 / -1', gridRow: 1 }
            : { position: 'absolute', insetInline: 0 }
        }
      />
    </Grid>
  );
};
