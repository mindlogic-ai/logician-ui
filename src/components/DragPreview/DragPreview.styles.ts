import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * How far the moving copy grows when it is picked up.
 *
 * 1.02 and no more: it is the hover-scale ceiling in design law 18, and a drag
 * preview is the one surface that sits under the pointer for the whole gesture.
 * The reel this came from lifts to 105%; on a 900px admin row that is 45px of
 * growth, which reads as a zoom rather than a pick-up. The shadow does most of
 * the lifting; the scale only has to agree with it.
 */
export const DRAG_PREVIEW_SCALE = 1.02;

/**
 * The moving copy of a dragged item — the thing that follows the pointer.
 *
 * A raised surface: `bg.surface`, the `md` shadow, the `md` radius and a closed
 * hand. The pointer sits over the copy for the whole drag, so the copy is what
 * the cursor is read from; it must stay hit-testable (no `pointer-events: none`)
 * or the hand would come from whatever is underneath. Keep it a picture of the
 * row: no buttons, menus or tooltips inside. It owns no size and no padding; the drag library sizes the overlay to
 * the row that was picked up, and the call site lays out what goes inside.
 *
 * It grows to {@link DRAG_PREVIEW_SCALE} on mount, on the `press` clock
 * (120ms, ease-out), so being picked up answers the pointer going down the way
 * a button press does — touch, not travel. `scale`, never `transform: scale()`:
 * drag libraries position their overlay with `transform`, and the individual
 * property composes with it instead of replacing it (the same reason `Button`
 * presses with `scale`).
 *
 * In dark mode a black shadow lifts nothing off a dark canvas, so the surface
 * also gets a hairline edge, drawn inside the box so a full-width row that is
 * clipped by its scroll container keeps all four sides.
 *
 * Under reduced motion the copy is still raised (shadow, edge, cursor) but does
 * not grow and does not animate. Being lifted is information; the growth is not.
 */
export const dragPreview: SystemStyleObject = {
  bg: 'bg.surface',
  borderRadius: 'md',
  boxShadow: 'md',
  cursor: 'grabbing',
  scale: String(DRAG_PREVIEW_SCALE),
  animationName: 'drag-lift',
  animationDuration: 'motion.press',
  animationTimingFunction: 'emphasized',
  _dark: {
    outline: '1px solid',
    outlineColor: 'border.default',
    outlineOffset: '-1px',
  },
  _motionReduce: {
    scale: '1',
    animationName: 'none',
  },
};

/**
 * The item left behind while its copy moves — the slot it will land in.
 *
 * Dimmed, not hidden: the slot is what shows where the drop will land, and in
 * a sortable list it slides to each new position as the others make way. Not
 * hidden either because a list whose item vanished reads as one that lost it.
 *
 * Opacity is acceptable here and nowhere else in a list. A dimmed row usually
 * means *disabled*, which is why the copy must never be the dimmed one (that is
 * the defect this recipe exists to fix: a dragged row fading in place reads as
 * switched off rather than picked up). The placeholder only exists for the
 * length of a drag, next to a raised copy that says what is going on.
 */
export const dragPlaceholder: SystemStyleObject = {
  opacity: 0.4,
};
