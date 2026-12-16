---
'@mindlogic-ai/logician-ui': patch
---

Fields:

- The invalid outline of `Input`, `Textarea`, `Select` / `Combobox` /
  `FieldTrigger` and `PinInput` is `danger.fg` instead of `danger.solid`. In
  high-contrast dark mode `danger.solid` was 2.53:1 on the canvas, under the
  3:1 a field boundary needs. Light mode is unchanged; in dark mode the outline
  is the lighter error-text red.
- `ComboboxField`'s default `emptyText` is the translated built-in
  `no_results` string (검색 결과가 없습니다 / No results found …), following
  `LogicianProvider`'s language, instead of the English literal.
