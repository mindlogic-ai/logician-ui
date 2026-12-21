import { ForwardedRef, forwardRef } from 'react';
import { Box } from '@chakra-ui/react';

import { cssList } from '../Button/Button.styles';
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
 * One `div`, `aria-hidden` by default: the source item stays in the DOM and is
 * the accessible one, so the copy would otherwise be read out a second time.
 * It still takes the pointer (hiding from assistive technology does not change
 * hit testing), so the closed hand shows. Pass `aria-hidden={false}` only when
 * the copy is the sole place the item is described.
 *
 * Its own `css` merges over the recipe, so a call site can change the
 * radius of a card or a pill without losing the rest.
 *
 * ## Tables
 *
 * A drag overlay wraps its copy in its own fixed-position `div` (dnd-kit's
 * `DragOverlay` does), so a `<tr>` cannot be the copy: it would be a row
 * outside any table. Render a summary of the row (its grip and
 * name) in a `DragPreview`, as the sidebar does, and give the `<tr>` left behind
 * `css={dragPlaceholder}`.
 */
export const DragPreview = forwardRef(
  ({ css, ...rest }: DragPreviewProps, ref?: ForwardedRef<HTMLDivElement>) => (
    <Box
      ref={ref}
      aria-hidden
      {...rest}
      // The recipe object as is when the call site adds nothing, so Chakra's
      // style memo keeps hitting while the overlay re-renders on every move.
      css={css === undefined ? dragPreview : cssList(dragPreview, css)}
    />
  )
);

DragPreview.displayName = 'DragPreview';
