---
'@mindlogic-ai/logician-ui': minor
---

SelectField and ComboboxField hide their open menu once the trigger scrolls out
of view, and show it again when the trigger scrolls back
(`positioning.hideWhenDetached`, on by default). Before, the portalled menu
stayed open and floated over the page header with nothing to anchor to.
Both fields take a new `positioning` prop, merged over that default; pass
`{ hideWhenDetached: false }` to keep the old behaviour.
