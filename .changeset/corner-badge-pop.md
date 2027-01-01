---
'@mindlogic-ai/logician-ui': minor
---

`CornerBadge` pops its badge out of the icon when it goes from hidden to shown
(300ms, `overshoot`; none under reduced motion). A count that only changes and a
badge there on mount do not move.

New `isLoading` prop: pass it until the unread state is known. It hides the
badge, and the first value after it shows with no motion. Without it, a count
that is 0 until its request answers pops on every page load. New theme keyframe:
`badge-pop`.
