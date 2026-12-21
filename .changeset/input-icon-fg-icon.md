---
'@mindlogic-ai/logician-ui': patch
---

`Input` now gives its `leftIcon` and `rightIcon` slots `fg.icon`. They used to
take Chakra's InputElement default `fg.muted` (light ink `#3F3B37`), darker than
the `border.control` outline (`#8F8A82`), so a search icon passed without a
colour read heavier than the field around it. An icon that sets its own
`color` keeps it, and an `IconButton` in the slot keeps its variant colour.
