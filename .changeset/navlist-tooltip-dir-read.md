---
'@mindlogic-ai/logician-ui': patch
---

`NavList`: the list's text direction (used only to place row tooltips) is read on mount and when a pointer or focus enters the list, instead of with `getComputedStyle` in a layout effect after every render. An app rail that re-renders on each list update no longer forces a style recalculation inside each commit. Tooltip placement in right-to-left pages is unchanged; a page that switches `dir` after mount is picked up before the next tooltip opens. `onPointerEnter` and `onFocus` passed to `NavList` still run.
