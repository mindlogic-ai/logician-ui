---
'@mindlogic-ai/logician-ui': patch
---

Type polish from the design-terms audit (reel 4):

- Tabular figures (`font-variant-numeric: tabular-nums`) in Table `cell` and
  `columnHeader`, the `MaxLengthIndicator` counter, the `Pagination` page text
  and the `RadialProgress` label, so number columns line up and ticking
  counters keep their width.
- `RadialProgress`: the centre label inherits the brand face (the hard-coded
  system font stack is gone) and is centred with flex on the ring box.
- `textStyle="2xs"` is 11px → 12px. It read Chakra's rem tokens and rendered
  8.75px / 10.5px against the 14px root. `textStyle="caption"` gets a px floor,
  `max(11px, 0.6875em)` → `max(12px, 0.75em)`: 11 → 12px at the root (was
  9.6 / 10.5px), unchanged in a 16px `ScaledContext`.
- `textStyle="overline"` drops its +0.05em tracking when the language is
  Korean (`:lang(ko)`); Latin eyebrows keep it.
- Typography `H1`–`H5`, `Text`, `Subtitle`, `Subtext`, `Caption`, `Overline`:
  passing `fontSize` no longer drops the tier's `textStyle`. Only the size
  changes; line height, tracking and weight stay, and the size applies at every
  breakpoint. A sized heading now carries its tier's weight (h1/h2 extrabold)
  and a sized body tier its medium weight, where both used to fall back to the
  recipe or the inherited weight; pass `fontWeight` to keep a lighter one.
- Global styles: `text-wrap: balance` on `h1`–`h6` and `text-wrap: pretty` on
  `p`, `li`, `figcaption`. Progressive; an element's own `textWrap` wins.
