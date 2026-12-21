export { DragPreview } from './DragPreview';
// `dragPreview` (the surface) stays internal: `DragPreview` is the one way to
// draw the copy. `dragPlaceholder` is public because it lands on the app's own
// source item, often a `<tr>`.
export { DRAG_PREVIEW_SCALE, dragPlaceholder } from './DragPreview.styles';
export type { DragPreviewProps } from './DragPreview.types';
