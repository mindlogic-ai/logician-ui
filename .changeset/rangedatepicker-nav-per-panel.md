---
'@mindlogic-ai/logician-ui': patch
---

RangeDatePicker shows the back buttons (`<<` `<`) only on the first month and
the forward buttons (`>` `>>`) only on the last. Every month's buttons move
both months, so the left month's `<<` used to move the right month as well.
The hidden buttons keep their space, so the month names stay where they were.
With one month (`monthsToDisplay: 1`) all four stay.
