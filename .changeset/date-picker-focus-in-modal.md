---
'@mindlogic-ai/logician-ui': patch
---

SingleDatePicker: the calendar's keyboard works inside a `Modal`. Its popover is now a modal popover (zag's own focus trap, stacked above the Modal's) instead of a non-modal one with a hand-set `aria-modal="true"`, which made the Modal's focus trap pull every focus out of the calendar back to the trigger. Escape or a click outside closes the calendar only; the Modal stays open. `defaultIsOpen` now also puts focus on the day.
