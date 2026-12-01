---
'@mindlogic-ai/logician-ui': patch
---

RangeDatePicker and SingleDatePicker no longer show the `<<` `>>` buttons in
the calendar header; only `<` `>` (one month) stay. `<<` `>>` jumped 12 months,
which left a picked range out of view so it read as cleared although the value
never changed. A call site that passes its own `propsConfigs.calendarPanelProps`
replaces the pickers' calendar defaults as before, this one included.
