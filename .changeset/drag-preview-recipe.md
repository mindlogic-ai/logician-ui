---
'@mindlogic-ai/logician-ui': minor
---

New `DragPreview` and `dragPlaceholder`: the look of a drag, with no drag and
drop of its own. `DragPreview` is the lifted copy an app renders inside its drag
library's overlay (dnd-kit `DragOverlay`): `bg.surface`, `md` shadow, `md`
radius, `cursor: grabbing`, grows to `DRAG_PREVIEW_SCALE` (1.02, the design-law
hover cap) on the `press` clock via a new `drag-lift` keyframe, a hairline edge
in dark mode, and `pointer-events: none`. Under reduced motion it stays raised
but does not grow. `dragPlaceholder` dims the source item left behind as the
drop slot. Usage page covers tables (a `<tr>` cannot be the portaled copy).
