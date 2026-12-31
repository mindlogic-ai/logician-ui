---
'@mindlogic-ai/logician-ui': minor
---

`Masonry` shows its final layout from the first visible frame. Before, inside a
closed popover it measured every item as 0, and the items jumped to other
columns as the popover opened. It now ignores what it measures while hidden and
places the items before the frame is painted. Callers pass nothing.

The DOM order is now the children's order. It used to run column by column, so
Tab and a screen reader now follow the list. An item that changes column is no
longer remounted, and appended items never move the ones before them.

`numCols` can also be a function of the Masonry's own width, for a place whose
width does not follow the viewport.
