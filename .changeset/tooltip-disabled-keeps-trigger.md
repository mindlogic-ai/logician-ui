---
'@mindlogic-ai/logician-ui': patch
---

Tooltip: toggling `disabled` no longer remounts the trigger. It used to swap
the tree for bare children, so a popover or menu trigger passing
`disabled={isOpen}` was a new DOM node on every open, and its
`[aria-expanded=true]` open fill restarted from transparent — a visible
flicker. The trigger now stays mounted. While disabled the child still gets
none of the tooltip's or `triggerProps`' props (so a wrapped
`Popover.Trigger`/`Menu.Trigger` keeps its own `id`, `data-state` and
`aria-controls`), the content is not rendered, `open`/`defaultOpen` are
overridden to closed, and a tooltip that was showing closes and stays closed
when re-enabled.
