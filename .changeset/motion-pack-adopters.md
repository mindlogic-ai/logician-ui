---
'@mindlogic-ai/logician-ui': minor
---

The library's own components now use the motion pack (BZ-6816). No API change.

- `Code` (header and floating) and `CodeTabs`: the copy icon crosses to a check
  through `IconSwap`. `CodeTabs`' button had no check before, only a tooltip;
  its name is now translated (복사 → 복사 완료) instead of a fixed "Copy".
- `PasswordInput`: the eye crosses to the struck-through eye.
- `Workflow`: the canvas lock crosses between open and closed, and the issue
  banner and drawer section chevrons turn 180°. The issue banner's toggle now
  exposes `aria-expanded`.
- `FileInput`: the spinner hands over to the prompt through `ContentSwap`.
