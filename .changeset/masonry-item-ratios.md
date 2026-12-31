---
'@mindlogic-ai/logician-ui': minor
---

`Masonry` takes an optional `itemRatios` prop: the width / height of each child,
for pictures and videos whose proportions are known before they load. The items
are then placed without being measured, so nothing moves when they load or when
more are appended, and the DOM order stays the children's order instead of
running column by column. With it, `numCols` can also be a function of the
Masonry's own width. Without the prop, `Masonry` works as before.
