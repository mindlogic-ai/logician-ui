---
'@mindlogic-ai/logician-ui': minor
---

IconButton: on touch screens (`pointer: coarse`) every IconButton under 44px gets an invisible, centred 44×44 hit area (`::before`). The drawn size does not change and a mouse gets no extra area. An IconButton right after a control does not reach back over it, and one right before an input, link or label does not reach forward over it, so adjacent controls keep their own taps. A disabled IconButton's extra area takes no taps, and a call site that styles `_before` itself gets no area.

Parents of dense rows cap it with the new `iconButtonHitLimit({ block, inlineStart, inlineEnd })` (inheritable custom properties, `iconButtonHitVars`). `FileItem` caps it at its row padding and `NavList`'s trailing action at its own height, so taps cannot land on the next row. New exports: `iconButtonHitArea`, `iconButtonHitLimit`, `iconButtonHitVars`, `ICON_BUTTON_MIN_HIT`.
