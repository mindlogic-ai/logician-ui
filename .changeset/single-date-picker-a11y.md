---
'@mindlogic-ai/logician-ui': patch
---

`SingleDatePicker` draws its own calendar (WAI-ARIA APG date picker dialog)
instead of `chakra-dayzed-datepicker`'s. Same props, same look. Fixes three
defects that every consumer had:

- **Arrow keys stay in the grid.** ←/→ a day, ↑/↓ a week, Home/End the week's
  start/end, PageUp/PageDown a month (Shift: a year), crossing month edges and
  stopping at `minDate`/`maxDate`. Before, the arrows walked every `<button>`
  in the document. Tab cycles inside the dialog; Escape and a pick return
  focus to the trigger.
- **Names follow the provider `language`.** The month buttons are 이전 달 /
  다음 달 (not "Go forward 1 month"), each day is its full date
  (2026년 11월 29일 일요일, not "Sun Nov 29 2026") with `aria-selected`,
  `aria-current="date"` and `aria-disabled`, and the grid is named by its month.
  The dialog (`role="dialog"`) is named by the field's `<label>` /
  `aria-label` (else `placeholder`) plus the month it shows. New translation keys:
  `date_picker_prev_month`, `date_picker_next_month`, `date_picker_prev_year`,
  `date_picker_next_year`, `date_picker_keyboard_hint`.
- **Opens on the right month.** It opens on the picked date, else on `minDate`
  when that is ahead, else on today, every time it opens. Before, a month
  offset survived a selection, so the calendar opened months off.

Also: `minDate`/`maxDate` compare by day (a `minDate` of "now" no longer
disables today), `usePortal={false}` now actually renders in place, each day has a 44×44px
touch area on coarse pointers (in 44px tracks, so areas never overlap), and the
heading is the locale's month-year (2026년 11월) unless `configs.monthNames`
is passed. `RangeDatePicker` is unchanged.
