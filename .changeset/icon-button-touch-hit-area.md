---
'@mindlogic-ai/logician-ui': patch
---

IconButton: on touch screens (`pointer: coarse`) every IconButton under 44px gets an invisible, centred 44×44 hit area (`::before`). The drawn size does not change. An IconButton directly after another control does not extend back over it, so adjacent icons (수정 · 삭제) keep their own taps. A mouse gets no extra area. New exports: `iconButtonHitArea`, `ICON_BUTTON_MIN_HIT`.
