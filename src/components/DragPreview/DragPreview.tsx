import { ForwardedRef, forwardRef } from 'react';
import { Box, type SystemStyleObject } from '@chakra-ui/react';

import { dragPreview } from './DragPreview.styles';
import { DragPreviewProps } from './DragPreview.types';

/**
 * The lifted surface for the moving copy of a dragged item.
 *
 * The library has no drag and drop, and this does not add any. It is the
 * *look* of a drag, for the app's drag library to render inside its overlay
 * (dnd-kit's `DragOverlay`, or whatever replaces it):
 *
 * ```tsx
 * <DragOverlay dropAnimation={null}>
 *   {active && (
 *     <DragPreview display="flex" alignItems="center" gap={2} px={3} h="100%">
 *       <GripVerticalIcon boxSize="sm" />
 *       <Text mb={0}>{active.name}</Text>
 *     </DragPreview>
 *   )}
 * </DragOverlay>
 * ```
 *
 * and the source item takes {@link dragPlaceholder} while it is being dragged.
 *
 * One `div`. Its own `css` merges over the recipe, so a call site can change the
 * radius of a card or a pill without losing the rest.
 *
 * ## Tables
 *
 * A drag overlay is portaled to `<body>`, so a `<tr>` cannot be the copy: it
 * would be a row outside any table. Render a summary of the row (its grip and
 * name) in a `DragPreview`, as the sidebar does, and give the `<tr>` left behind
 * `css={dragPlaceholder}`.
 */
export const DragPreview = forwardRef(
  ({ css, ...rest }: DragPreviewProps, ref?: ForwardedRef<HTMLDivElement>) => (
    <Box
      ref={ref}
      {...rest}
      // Chakra merges an array in order, so the call site's entries win per
      // property. Its `css` may itself be an array (Chakra allows both).
      css={[
        dragPreview,
        ...((Array.isArray(css) ? css : [css]) as SystemStyleObject[]),
      ]}
    />
  )
);

DragPreview.displayName = 'DragPreview';
