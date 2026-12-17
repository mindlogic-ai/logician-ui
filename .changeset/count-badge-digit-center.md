---
'@mindlogic-ai/logician-ui': patch
---

CountBadge: trim the number's box to cap height and baseline (`text-box: trim-both cap alphabetic`) so the digits sit in the middle of the pill. Chrome rounds Wanted Sans's ascent and descent to whole pixels, which put the `sm` digits about 0.4px low and up to 0.75px low when the badge landed on a fractional pixel. Browsers without `text-box` render as before.
