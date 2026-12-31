import {
  Children,
  isValidElement,
  PropsWithChildren,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Box } from '@chakra-ui/react';

import { RatioMasonryProps } from './Masonry.types';
import { packByRatio } from './packByRatio';

/**
 * `Masonry` for items whose proportions are known up front. Only the frame is
 * measured, never the items, so nothing moves when their content loads. The
 * items stay siblings in their own order, which Tab and a screen reader follow.
 */
export const RatioMasonry = ({
  children,
  itemRatios,
  numCols = 3,
  gap = 4,
  ...rest
}: PropsWithChildren<RatioMasonryProps>) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState({ width: 0, gap: 0 });

  // Before paint, so the items are never seen unplaced.
  useLayoutEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      // `gap` can be a token in any unit; the browser resolves it to px.
      const gapPx = parseFloat(getComputedStyle(element).columnGap) || 0;
      setFrame((current) =>
        current.width === width && current.gap === gapPx
          ? current
          : { width, gap: gapPx }
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [gap]);

  const items = Children.toArray(children).filter(isValidElement);
  const layout = packByRatio(
    items.map((_, index) => itemRatios[index]),
    frame.width,
    typeof numCols === 'function' ? numCols(frame.width) : numCols,
    frame.gap
  );

  // `insetInlineStart`, not `left`, so the first item starts on the right in RTL.
  const itemStyles = layout.items.map(({ left, ...item }) => ({
    ...item,
    insetInlineStart: left,
    width: layout.columnWidth,
  }));

  return (
    <Box width="full" {...rest}>
      {/* Its own box, so padding on the Masonry stays outside the items. */}
      <Box
        ref={frameRef}
        position="relative"
        // Read back in px above; the items are placed absolutely.
        columnGap={gap}
        // Until the width is known the items have no size; do not let them spill.
        overflow={frame.width ? undefined : 'hidden'}
        style={{ height: layout.height }}
      >
        {items.map((child, index) => (
          <Box key={child.key} position="absolute" style={itemStyles[index]}>
            {child}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
