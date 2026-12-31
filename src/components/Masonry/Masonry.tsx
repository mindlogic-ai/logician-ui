import {
  Children,
  isValidElement,
  PropsWithChildren,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { Box } from '@chakra-ui/react';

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

export const Masonry = ({
  children,
  numCols = 3,
  gap = 4,
  horizontalArrangement = false,
  ...rest
}: PropsWithChildren<MasonryProps>) => {
  const items = Children.toArray(children).filter(isValidElement);
  const keys = items.map(({ key }) => String(key));
  const keyList = keys.join();

  const widthRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<Measured | null>(null);

  const measure = () => {
    const frame = frameRef.current;
    const width = widthRef.current?.offsetWidth;
    // Hidden (a closed popover, a tab panel) everything reads 0. Placing by
    // that would reshuffle the items when they are shown.
    if (!frame || !width) return;
    const columnGap = getComputedStyle(frame).columnGap;
    const gapValue = parseFloat(columnGap) || 0;
    const next: Measured = {
      width,
      gap: columnGap.endsWith('%') ? (gapValue / 100) * width : gapValue,
      heights: Object.fromEntries(
        keys.map((key, index) => [
          key,
          (frame.children[index] as HTMLElement).offsetHeight,
        ])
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
    Array.from(frameRef.current?.children ?? []).forEach((item) =>
      observer.observe(item)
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
  const columnWidth = measured
    ? `(100% - ${measured.gap * (columns - 1)}px) / ${columns}`
    : '';

  return (
    <Box width="full" {...rest}>
      {/* Watched for the width. Beside the items' frame, not the frame itself:
          its height follows the items, and observing that would loop. */}
      <Box ref={widthRef} aria-hidden height={0} />
      {/* A plain grid of the same column width until it has been measured, as
          in server-rendered HTML. */}
      <Box
        ref={frameRef}
        position="relative"
        display={layout ? 'block' : 'grid'}
        gridTemplateColumns={`repeat(${columns}, minmax(0, 1fr))`}
        alignItems="start"
        gap={gap}
        style={layout ? { height: layout.height } : undefined}
      >
        {items.map((child, index) => (
          <Box
            key={child.key}
            style={
              layout
                ? {
                    position: 'absolute',
                    top: layout.items[index].top,
                    // Not `left`, so the first column is on the right in RTL.
                    insetInlineStart: `calc((${columnWidth} + ${measured.gap}px) * ${layout.items[index].column})`,
                    width: `calc(${columnWidth})`,
                  }
                : undefined
            }
          >
            {child}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
