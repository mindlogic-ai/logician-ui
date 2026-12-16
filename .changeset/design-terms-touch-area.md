---
'@mindlogic-ai/logician-ui': minor
---

Touch targets: IconButton's 44px coarse-pointer hit area is now a shared style,
`touchHitArea` (new export, `src/utils/touchHitArea.ts`). It is applied to the
Tag remove (×) button and the Toast close button. Checkbox, Radio and Switch
controls get it through `unlabelledControlHitArea` (new export) when no visible
label sits beside them, e.g. a table row-select checkbox whose label is
`srOnly`; a visibly labelled control keeps its label as the target so stacked
options do not overlap. `Checkbox.Label`, `Switch.Label` and `Radio.Text` mark
`srOnly` with `data-sr-only` for that. Drawn sizes do not change and a mouse
gets no extra area. The `iconButtonHitLimit` caps apply to all of them.
