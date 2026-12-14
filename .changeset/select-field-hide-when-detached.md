---
'@mindlogic-ai/logician-ui': minor
---

SelectField closes its open menu, and ComboboxField hides it, once the trigger
is scrolled out of view inside a scroll container (`positioning.hideWhenDetached`,
on by default; ComboboxField shows the menu again when the trigger comes back).
Before, the portalled menu stayed open and floated over the page header with
nothing to anchor to. Both fields take a new `positioning` prop, merged over that
default (SelectField keeps Chakra's `sameWidth: true`); pass
`{ hideWhenDetached: false }` to keep the old behaviour.
