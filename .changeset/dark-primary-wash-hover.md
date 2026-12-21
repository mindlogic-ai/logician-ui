---
'@mindlogic-ai/logician-ui': patch
---

Dark `primary.wash` / `primary.washActive` are now one step above `bg.surface`
(ink `#2E2F2F` / `#363636`, slate `#30343C` / `#373B43`, high contrast too).
They were `bg.surface` itself / `bg.muted`, so in dark mode a `secondary` or
`ghost` Button, IconButton, Tab, clickable Table row, highlighted Menu / Select
item and DatePicker day showed no hover, and a `subtle` Button had no fill.
They now take `layer.1.hover` / `layer.1.active`, the same way light takes
`layer.2.hover` / `layer.2.active` over its white surface. Anything an app
fills with `primary.wash` at rest (unread rows, selected cards) is now
visible in dark as well.
