---
'@mindlogic-ai/logician-ui': minor
---

`BottomSheet` moves on a spring that starts at the finger's speed. Before, every
release ran the same fixed curve, and a swipe closed the sheet almost at once
however fast the finger was going. A finger can now also catch the sheet while
it is still moving. Opening, closing and changing snap point use the same spring,
so a close takes about 350 to 450ms instead of 150ms. No API change; reduced
motion keeps the plain fade.

New motion tokens: `MOTION_SPRING.settle` (a framer-motion `transition`) and
`MOTION_RUBBER_BAND`. New helpers: `springTo` (the same spring without
framer-motion), and `rubberBand` / `undoRubberBand` for dragging content past
its edge.
