---
'@mindlogic-ai/logician-ui': patch
---

`SwapTransition` finishes its exit on time when its parent re-renders, or the key changes again, while the old content is leaving. Before, each update restarted the exit, so frequent updates kept the old content on screen.
