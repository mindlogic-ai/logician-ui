# Changelog

## 5.0.0-alpha.63

### Minor Changes

- a09671f: `Masonry` shows its final layout from the first visible frame. Before, inside a
  closed popover it measured every item as 0, and the items jumped to other
  columns as the popover opened. It now ignores what it measures while hidden and
  places the items before the frame is painted. Callers pass nothing.

  The DOM order is now the children's order. It used to run column by column, so
  Tab and a screen reader now follow the list. An item that changes column is no
  longer remounted, and appended items never move the ones before them.

  `numCols` can also be a function of the Masonry's own width, for a place whose
  width does not follow the viewport.

## 5.0.0-alpha.62

### Minor Changes

- f92294d: `BottomSheet` moves on a spring that starts at the finger's speed. Before, every
  release ran the same fixed curve, and a swipe closed the sheet almost at once
  however fast the finger was going. A finger can now also catch the sheet while
  it is still moving. Opening and changing snap point use the same spring. A swipe
  that closes the sheet now takes about 350 to 450ms; the close button, Escape and
  the overlay still take under 200ms. No API change; reduced motion keeps the
  plain fade.

  New motion tokens: `MOTION_SPRING.settle` (a framer-motion `transition`) and
  `MOTION_RUBBER_BAND`. New helpers: `springTo` (the same spring without
  framer-motion), and `rubberBand` / `undoRubberBand` for dragging content past
  its edge.

## 5.0.0-alpha.61

### Minor Changes

- c2bd281: New `StatusDot`: a small filled dot in a status `tone` (`success`, `warning`,
  `danger`, `info`, `neutral`), with an optional label as `children`.
  `hideLabel` keeps the label for screen readers only, and a dot with no label is
  `aria-hidden`. `size` is `sm` (6px) or `md` (8px, default). `pulse` marks
  something still running and stops under reduced motion.

## 5.0.0-alpha.60

### Patch Changes

- 84977a8: Docs: `Guidelines / Forms`, a bilingual (English / 한국어) page on choosing a
  control, wording its label and laying out a form, with live examples and a
  checklist. The Select, Radio, SegmentedControl, Input and FormLabel usage pages
  now follow it: two to seven options are shown rather than put in a dropdown,
  and a label may be a short question where a noun leaves the choice open.

## 5.0.0-alpha.59

### Patch Changes

- 5ffc676: `SwapTransition` finishes its exit on time when its parent re-renders, or the key changes again, while the old content is leaving. Before, each update restarted the exit, so frequent updates kept the old content on screen.

## 5.0.0-alpha.58

### Minor Changes

- 66d0e63: The library's own components now use the motion pack (BZ-6816). No API change.
  - `Code` (header and floating) and `CodeTabs`: the copy icon crosses to a check
    through `IconSwap`. `CodeTabs`' button had no check before, only a tooltip;
    its name is now translated (복사 → 복사 완료) instead of a fixed "Copy".
  - `PasswordInput`: the eye crosses to the struck-through eye.
  - `Workflow`: the canvas lock crosses between open and closed, and the issue
    banner and drawer section chevrons turn 180°. The issue banner's toggle now
    exposes `aria-expanded`.
  - `FileInput`: the spinner hands over to the prompt through `ContentSwap`.

## 5.0.0-alpha.57

### Minor Changes

- 511cf32: Motion pack (BZ-6816). Defaults stay as they are except for four retimings.

  Retimed, no API change:
  - `Shake`: each swing is smaller than the last (1, .85, .6, .4, .2, .07 of
    `distance`), so it settles instead of wobbling. Same 300ms.
  - `SeeMoreButton`: the chevron nudges 3px down on hover and keyboard focus
    (`fast` · `emphasized`). None under reduced motion.
  - `Menu`, `Combobox` and `Select` content grows from the trigger: the recipe's
    slide and fade plus a `.95 → 1` scale around `--transform-origin`, still on
    the `presence-anchored` 200 / 100ms clock. Popover already scaled from its
    origin; Tooltip is unchanged.
  - `Toast`: enters on `motion.base` · `emphasized` and leaves in `fast` ·
    `standard` (was 400ms both ways); a fade under reduced motion.

  New options (off by default):
  - `SwapTransition` `axis="y"` and `blur` — a line of text turning into the next.
  - `CountUp` `mode="digits"` — only the changed digits drop into place.
  - `Input` `onClear` — a × that empties the field, calls `onClear` and keeps focus.

  New components: `ShimmerText`, `IconSwap`, `SuccessMark`, `ContentSwap`
  (owns no skeleton — pass your own as `fallback`) and `ActivityBorder`. Every
  new animation has a reduced-motion branch. `Appear` gains a usage example for
  lines of text revealing in sequence with `staggerProps`.

  Theme keyframes: `digit-in`, `shimmer-sweep`, `activity-turn`, and blurred variants `appear-in-blur`, `swap-in-blur`,
  `swap-out-blur`. The existing `appear-in`, `swap-in` and `swap-out` are
  unchanged and still never touch `filter`.

  Fixed: `CountUp` now actually honours reduced motion (shows the final value at
  once, as documented). It read the setting through `useBreakpointValue`, which
  never resolves `_motionReduce`; the new internal `usePrefersReducedMotion`
  replaces it.

## 5.0.0-alpha.56

### Patch Changes

- ea064f4: `Input` now gives its `leftIcon` and `rightIcon` slots `fg.icon`. They used to
  take Chakra's InputElement default `fg.muted` (light ink `#3F3B37`), darker than
  the `border.control` outline (`#8F8A82`), so a search icon passed without a
  colour read heavier than the field around it. An icon that sets its own
  `color` keeps it, and an `IconButton` in the slot keeps its variant colour.

## 5.0.0-alpha.55

### Patch Changes

- db1e417: Dark `primary.wash` / `primary.washActive` are now one step above `bg.surface`
  (ink `#2E2F2F` / `#363636`, slate `#30343C` / `#373B43`, high contrast too).
  They were `bg.surface` itself / `bg.muted`, so in dark mode a `secondary` or
  `ghost` Button, IconButton, Tab, clickable Table row, highlighted Menu / Select
  item and DatePicker day showed no hover, and a `subtle` Button had no fill.
  They now take `layer.1.hover` / `layer.1.active`, the same way light takes
  `layer.2.hover` / `layer.2.active` over its white surface. Anything an app
  fills with `primary.wash` at rest (unread rows, selected cards) is now
  visible in dark as well.

## 5.0.0-alpha.54

### Minor Changes

- 9dd3090: New `DragPreview` and `dragPlaceholder`: the look of a drag, with no drag and
  drop of its own. `DragPreview` is the lifted copy an app renders inside its drag
  library's overlay (dnd-kit `DragOverlay`): `bg.surface`, `md` shadow, `md`
  radius, `cursor: grabbing`, grows to `DRAG_PREVIEW_SCALE` (1.02, the design-law
  hover cap) on the `press` clock via a new `drag-lift` keyframe, and a hairline
  edge in dark mode. Under reduced motion it stays raised but does not grow. It is
  `aria-hidden` by default, since the source item stays the accessible one.
  `dragPlaceholder` marks the source item left behind as the drop slot with a
  `bg.muted` fill and a dashed `border.strong` edge, keeping its text at full
  contrast. The usage page covers tables (a `<tr>` cannot be the overlay's copy),
  one `DragOverlay` per `DndContext`, and turning off dnd-kit's transitions under
  reduced motion.

## 5.0.0-alpha.53

### Patch Changes

- 5375011: NavList.Group: a collapsible title's chevron now sits right after the title text (`1rem`, previously at the row's end), leaving the row's end free for an app-placed action such as ＋. The whole title row still toggles.

## 5.0.0-alpha.52

### Patch Changes

- c864519: CountBadge: trim the number's box to cap height and baseline (`text-box: trim-both cap alphabetic`) so the digits sit in the middle of the pill. Chrome rounds Wanted Sans's ascent and descent to whole pixels, which put the `sm` digits about 0.4px low and up to 0.75px low when the badge landed on a fractional pixel. Browsers without `text-box` render as before.

## 5.0.0-alpha.51

### Patch Changes

- fbc88c3: SingleDatePicker: the calendar's keyboard works inside a `Modal`. Its popover is now a modal popover (zag's own focus trap, stacked above the Modal's) instead of a non-modal one with a hand-set `aria-modal="true"`, which made the Modal's focus trap pull every focus out of the calendar back to the trigger. Escape or a click outside closes the calendar only; the Modal stays open. `defaultIsOpen` now also puts focus on the day.

## 5.0.0-alpha.50

### Patch Changes

- 5588b33: `SingleDatePicker` draws its own calendar (WAI-ARIA APG date picker dialog)
  instead of `chakra-dayzed-datepicker`'s. Same props, same look. Fixes three
  defects that every consumer had:
  - **Arrow keys stay in the grid.** ←/→ a day, ↑/↓ a week, Home/End the week's
    start/end, PageUp/PageDown a month (Shift: a year), crossing month edges and
    stopping at `minDate`/`maxDate`. Before, the arrows walked every `<button>`
    in the document. Tab cycles inside the dialog; Escape and a pick return
    focus to the trigger.
  - **Names follow the provider `language`.** The month buttons are 이전 달 /
    다음 달 (not "Go forward 1 month"), each day is its full date
    (2026년 11월 29일 일요일, not "Sun Nov 29 2026") with `aria-selected`,
    `aria-current="date"` and `aria-disabled`, and the grid is named by its month.
    The dialog (`role="dialog"`) is named by the field's `<label>` /
    `aria-label` (else `placeholder`) plus the month it shows. New translation keys:
    `date_picker_prev_month`, `date_picker_next_month`, `date_picker_prev_year`,
    `date_picker_next_year`, `date_picker_keyboard_hint`.
  - **Opens on the right month.** It opens on the picked date, else on `minDate`
    when that is ahead, else on today, every time it opens. Before, a month
    offset survived a selection, so the calendar opened months off.

  Also: `minDate`/`maxDate` compare by day (a `minDate` of "now" no longer
  disables today), `usePortal={false}` now actually renders in place, each day has a 44×44px
  touch area on coarse pointers (in 44px tracks, so areas never overlap), and the
  heading is the locale's month-year (2026년 11월) unless `configs.monthNames`
  is passed. `RangeDatePicker` is unchanged.

## 5.0.0-alpha.49

### Minor Changes

- f7453bc: Touch targets: IconButton's 44px coarse-pointer hit area is now a shared style,
  `touchHitArea` (new export, `src/utils/touchHitArea.ts`). It is applied to the
  Tag remove (×) button and the Toast close button. Checkbox, Radio and Switch
  controls get it through `unlabelledControlHitArea` (new export) when no visible
  label sits beside them, e.g. a table row-select checkbox whose label is
  `srOnly`; a visibly labelled control keeps its label as the target so stacked
  options do not overlap. `Checkbox.Label`, `Switch.Label` and `Radio.Text` mark
  `srOnly` with `data-sr-only` for that. Drawn sizes do not change and a mouse
  gets no extra area. The `iconButtonHitLimit` caps apply to all of them.

### Patch Changes

- f7453bc: Fields:
  - The invalid outline of `Input`, `Textarea`, `Select` / `Combobox` /
    `FieldTrigger` and `PinInput` is `danger.fg` instead of `danger.solid`. In
    high-contrast dark mode `danger.solid` was 2.53:1 on the canvas, under the
    3:1 a field boundary needs. Light mode is unchanged; in dark mode the outline
    is the lighter error-text red.
  - `ComboboxField`'s default `emptyText` is the translated built-in
    `no_results` string (검색 결과가 없습니다 / No results found …), following
    `LogicianProvider`'s language, instead of the English literal.

- f7453bc: Type polish from the design-terms audit (reel 4):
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

## 5.0.0-alpha.48

### Patch Changes

- dff8379: CountBadge `md`: horizontal padding 5px → 4px, so the badge sits on the 4px spacing scale like `sm`. Two-digit counts get 2px narrower (28 → 26px); single digits keep the 18px minimum width.

## 5.0.0-alpha.47

### Patch Changes

- cd9c628: `NavList`: the list's text direction (used only to place row tooltips) is read on mount and when a pointer or focus enters the list, instead of with `getComputedStyle` in a layout effect after every render. An app rail that re-renders on each list update no longer forces a style recalculation inside each commit. Tooltip placement in right-to-left pages is unchanged; a page that switches `dir` after mount is picked up before the next tooltip opens. `onPointerEnter` and `onFocus` passed to `NavList` still run.

## 5.0.0-alpha.46

### Patch Changes

- 88b4a76: Docs: `IconButton` usage page (en/ko) explains how to keep the focus ring when
  restyling focus (`css` `'&:focus-visible'`, not a `_focusVisible` prop) and that
  a hover-revealed IconButton must also open on `:focus-visible`. The component
  guide gains a design polish checklist for component changes. No code changes.

## 5.0.0-alpha.45

### Minor Changes

- 1a2f8c6: IconButton: on touch screens (`pointer: coarse`) every IconButton under 44px gets an invisible, centred 44×44 hit area (`::before`). The drawn size does not change and a mouse gets no extra area. An IconButton right after a control does not reach back over it, and one right before an input, link or label does not reach forward over it, so adjacent controls keep their own taps. A disabled IconButton's extra area takes no taps, and a call site that styles `_before` itself gets no area.

  Parents of dense rows cap it with the new `iconButtonHitLimit({ block, inlineStart, inlineEnd })` (inheritable custom properties, `iconButtonHitVars`). `FileItem` caps it at its row padding and `NavList`'s trailing action at its own height, so taps cannot land on the next row. New exports: `iconButtonHitArea`, `iconButtonHitLimit`, `iconButtonHitVars`, `ICON_BUTTON_MIN_HIT`.

## 5.0.0-alpha.44

### Minor Changes

- 0d157d0: New `CornerBadge` puts a `CountBadge` on the top-end corner of the icon
  or avatar it wraps (`children`). The badge has no ring on any host.
  `overlap="circular"` moves the badge onto the edge of a square round host
  such as an Avatar (default `rectangular`), and `invisible` hides the badge but
  keeps the icon. `CountBadge` itself is unchanged.

## 5.0.0-alpha.43

### Minor Changes

- a1d7389: SelectField closes its open menu, and ComboboxField hides it, once the trigger
  is scrolled out of view inside a scroll container (`positioning.hideWhenDetached`,
  on by default; ComboboxField shows the menu again when the trigger comes back).
  Before, the portalled menu stayed open and floated over the page header with
  nothing to anchor to. Both fields take a new `positioning` prop, merged over that
  default (SelectField keeps Chakra's `sameWidth: true`); pass
  `{ hideWhenDetached: false }` to keep the old behaviour.

## 5.0.0-alpha.42

### Patch Changes

- 00429ff: Tooltip: toggling `disabled` no longer remounts the trigger. It used to swap
  the tree for bare children, so a popover or menu trigger passing
  `disabled={isOpen}` was a new DOM node on every open, and its
  `[aria-expanded=true]` open fill restarted from transparent — a visible
  flicker. The trigger now stays mounted. While disabled the child still gets
  none of the tooltip's or `triggerProps`' props (so a wrapped
  `Popover.Trigger`/`Menu.Trigger` keeps its own `id`, `data-state` and
  `aria-controls`), the content is not rendered, `open`/`defaultOpen` are
  overridden to closed, and a tooltip that was showing closes and stays closed
  when re-enabled.

## 5.0.0-alpha.41

### Minor Changes

- 1e86971: Button and IconButton have a built-in open state. A menu or popover trigger with
  `aria-expanded="true"` shows its variant's pressed (`_active`) colours — fill,
  plus border where the variant sets one, and IconButton ghost/secondary's darker
  glyph — without the press `scale` and without an added border; hovering it
  while open changes nothing. Derived from each variant's states by
  `withOpenState`, so every variant (and any new one) gets it. Disabled still
  wins, `isDestructive` keeps its label colour, and a Tooltip's `data-expanded`
  does not count (which is why this is not Chakra's `_expanded`). A call site's
  own `&[aria-expanded=true]` css still overrides the resting open colours. A
  `lift` button lifts only while closed, and keeps a call site's own `translate`
  / `filter` when it opens. IconButton now merges a call-site `css` (object or
  array) with its own instead of replacing it; Button accepts an array `css` too.
  FieldTrigger is unchanged. Products can drop
  their own open styling for these triggers.

## 5.0.0-alpha.40

### Patch Changes

- a5768b8: NavList `trailingActionVisibility="hover"`: the trailing action now shows on
  hover, keyboard focus (`:focus-visible`) or an open menu. Before, any focus in
  the row counted, so after a mouse click the row just opened kept its action
  (and gave up its label's end) until the member clicked somewhere else.

## 5.0.0-alpha.39

### Minor Changes

- 2ca9239: Secondary `Button` and `IconButton` outlines go back to the light
  `border.default` (reverts the alpha.36 change to `border.control`). A labelled
  button does not need a field's 3:1 edge, and at that weight every secondary
  chip outweighed its neighbours.

  New `FieldTrigger` for buttons that act as a field: a popover or menu trigger
  that shows the chosen value. It takes the `Select` trigger's recipe for its
  size (height, field padding, type, chevron) and its `border.control` outline,
  shows `placeholder` in `fg.placeholder` while empty, keeps the placeholder in
  the accessible name once a value is shown, and leaves `aria-haspopup` /
  `aria-expanded` to the `Popover.Trigger` / `Menu.Trigger` that wraps it.

  ```tsx
  <Popover.Trigger asChild>
    <FieldTrigger placeholder="이벤트" w="2xs">
      {selected.length > 0 && <SelectionSummary labels={selected} />}
    </FieldTrigger>
  </Popover.Trigger>
  ```

  `FieldTrigger` takes an optional `startElement`, an icon ahead of the value,
  and an optional `indicator` that replaces the chevron (`null` draws none).
  Both are drawn in the chevron's colour and size.

  `SingleDatePicker` / `RangeDatePicker` triggers are now a `FieldTrigger`
  instead of a secondary `Button`: the same height, field padding, type and
  `border.control` outline as the `Select` beside them. The calendar stays on
  the leading edge (now sized and coloured like the chevron, as the trigger's
  `startElement`), and there is no chevron. While nothing is picked they
  show a new `placeholder` prop in `fg.placeholder` (default 날짜 선택 / 기간
  선택, following the provider language) instead of an empty button, and the
  placeholder stays in the accessible name once a date is shown. `size` maps
  onto the field sizes (`2xs` → `xs`, `xl` → `lg`). `propsConfigs.triggerBtnProps`
  keeps its name and now takes `FieldTrigger` props; `w`, `bg`, `justifyContent`
  and `aria-label` work as before. A `disabled` picker now disables its trigger.
  The library's ignored trigger options (`triggerVariant`, `triggerIcon`, a
  `children` render prop) are dropped from the props type.

## 5.0.0-alpha.38

### Patch Changes

- 253fdf9: Typography (`H1`–`H5`, `Text`, `Subtitle`, `Subtext`, `Caption`, `Overline`,
  `Link`), `InlineCode`, `Code`, `MaxLengthIndicator`, `ModalHeader` and `Th`: a
  prop passed as an explicit `undefined` (e.g. `textStyle={cond ? x : undefined}`,
  or a wrapper forwarding an optional `color={color}`) no longer wipes the
  component's default. It now behaves the same as leaving the prop out, so a
  heading keeps its `textStyle` instead of falling back to Chakra's base
  `Heading` size. Passing `fontSize` still drops the default `textStyle`.

  Visible change for callers that relied on the old behaviour: an explicit
  `undefined` used to leave the property unset (so e.g. the colour was inherited
  from the parent); it now gets the component default (`fg.default` for `Text`,
  `fg.emphasized` for headings). Pass the value you want explicitly — e.g.
  `color="inherit"` — to keep inheriting.

## 5.0.0-alpha.37

### Patch Changes

- 5ed1268: `Switch`: a disabled switch keeps a visible track. Off draws a `disabled.fg`
  outline with a `disabled.fgGhost` thumb, and on fills the track with
  `disabled.fg`. Before, both states filled the track with `disabled.bg` and
  dropped the outline, so on a `disabled.bg` surface (a disabled card or row)
  only the thumb showed. The lighter off outline and thumb keep a disabled off
  switch from reading as an enabled one.

## 5.0.0-alpha.36

### Patch Changes

- d91e1f2: Secondary Button and IconButton outlines use `border.control` (3:1), the same
  token as Input, Select and Checkbox, instead of the decorative `border.default`
  (~1.4:1). A secondary button next to a field now has the same border.

## 5.0.0-alpha.35

### Patch Changes

- 85bdb66: Placeholders are lighter so an empty field no longer reads like a typed value
  (R30 2nd-round QA #8). Native `::placeholder`, `[data-placeholder]` and
  Select's empty value text now use `fg.placeholder` instead of Chakra's
  `fg.muted/80` (~6:1). The token clears 4.5:1 on both field fills (`bg.surface`
  and the `subtle` variant's `bg.muted`), 7:1 in high contrast: BAZE light
  `#726D68` (5.1:1 on white), dark `#989592`.

## 5.0.0-alpha.34

### Patch Changes

- c7c9e0d: Placeholders are upright again: reverts the italic `::placeholder` and Select
  empty value text from alpha.33. The synthesised slant clipped the last glyph
  in truncated fields and did not suit Hangul or search inputs.

## 5.0.0-alpha.33

### Patch Changes

- 58930ce: Placeholders are now italic so an empty field no longer reads like a typed
  value (R30 2nd-round QA #8). A global `*::placeholder { font-style: italic }`
  covers every native placeholder — Input, Textarea, PasswordInput, the
  Combobox input, MonthPicker and any raw `<input>`/`<textarea>` in the app —
  and Select's empty value text gets the same slant through its trigger recipe.
  Placeholder colour is unchanged. Editors that draw a placeholder as their own
  element (e.g. a Lexical contenteditable overlay) are not affected.

## 5.0.0-alpha.32

### Patch Changes

- 52ad02c: TableContainer: `overflowY` defaults to `hidden` (horizontal stays `auto`).
  Chakra's `Table.ScrollArea` scrolls on both axes, and rows with fractional
  heights (56.5px, 61.375px) round `scrollHeight` 1px above `clientHeight`, so
  every table showed a 1px vertical scrollbar with nothing overflowing. Tables
  that need to scroll vertically (fixed `maxH`, flex height) pass
  `overflowY="auto"`, which still overrides the default.

## 5.0.0-alpha.31

### Patch Changes

- 6b37802: Code: Shiki is no longer bundled into `dist`. The build used to copy every
  Shiki grammar and theme into `dist/node_modules` (about 46 MB of a 60 MB
  package), so apps shipped a second Shiki beside the one they installed.
  `import('shiki')` now resolves to the app's own copy. Shiki stays in
  `dependencies`, so no app needs to add it, and highlighting is unchanged.

## 5.0.0-alpha.30

### Patch Changes

- 9d21eae: SegmentedControl `xs` / `2xs`: root padding 2px instead of 4px. The outer height
  still equals the control scale's height; the item gains 4px (an `xs` item is
  24px instead of 20px inside a 16px `ScaledContext`), so the label no longer
  outgrows its item and stops reading squeezed against the indicator.

## 5.0.0-alpha.29

### Major Changes

- 95c17da: One size scale for every control (R28 3차 QA #18). **Visual change** — controls
  composed in one row now line up from their `size` prop alone.

  `controlSizes` (`src/theme/controlSizes.ts`, exported with `getControlSize`,
  `CONTROL_SIZES`, `CORE_CONTROL_SIZES`, `CONTROL_RADIUS`, `controlHeightToken`,
  `controlHeightVar`) is the single table every control reads: Button's heights
  (xs `sizes.8` 28px · sm `sizes.9` 31.5px · md `sizes.10` 35px · lg `sizes.11`
  38.5px at the 14px root; 28 / 36 / 40 / 44px inside a 16px `ScaledContext`),
  one textStyle per size, Button's icon ramp, two inline-padding ramps (action /
  field) and Button's 8px corner. Button and IconButton do not change.

  What consumers will see change:
  - **Tag (interactive)** — `as="button"`, `selected`, `onClick` or a link: the
    control height, type, padding and icon size of its `size` (default `md`,
    35px) instead of the badge size (`lg` was 21px; `<Tag as="button" size="lg">`
    is now 38.5px). New `size="xs"`. Static tags are unchanged. The deprecated
    `Chip` alias follows Tag (keeps its pill radius and padding).
  - **SegmentedControl** — outer height equals Button at every size (was +1px at
    the root: 29 / 32.5 / 36 / 39.5 → 28 / 31.5 / 35 / 38.5px); label type is the
    control type (xs 10.5 → 12.25px, sm / md 12.25 → 14px); item padding uses
    the action ramp. The 4px root padding and the inset ring are kept.
  - **Input / PasswordInput / Textarea / Select `lg` and `xl`** — type back on
    the control step (16 / 18.3px → 14 / 16px). Height unchanged at the root;
    inside a 16px `ScaledContext` Input / Select `lg` is 44px (was 50.3px).
  - **Combobox `lg`** — 38.5px (was 42px).
  - **Input, Textarea, Select, Combobox** — 8px corners (was 6px).
  - **Switch label** — the size's type (was a fixed 12.25px).
  - **SingleDatePicker / RangeDatePicker** — new `size` prop for the trigger; its
    calendar icon follows the control icon ramp (was a fixed 21px).
  - **MonthPicker** — new `size` prop (was always `md`); calendar icon on the
    icon ramp.
  - **Tabs** — `size` on `Tabs` resolves through the same scale (no change in
    value).

  Fix: the Select slot-recipe override passed a partial `slots` list, which
  Chakra merges by index — it had been overwriting Select's `label` and
  `positioner` slots. Slot overrides now pass Chakra's full anatomy.

  New Storybook page: **Foundations / Control sizes** (alignment per size, a
  table filter bar, form rows, and the filter bar inside `ScaledContext`).

## 5.0.0-alpha.28

### Patch Changes

- 0edf6bd: `SegmentedControl`: the selected indicator's corner radius is now the root's
  radius minus the root padding (floored at 0), so the inner and outer curves are
  concentric and the gap between them stays even. `borderRadius="full"` is
  unchanged.

  The light-mode indicator shadow drops from `md` (4px offset, 8px blur) to `xs`
  (1px, 2px): `md` filled the 4px track padding under the thumb and made it look
  like it sat low. Dark mode is unchanged.

  The root padding is now a fixed 4px instead of the `1` spacing token (0.25em).
  At a 14px font the token is 3.5px, and the indicator is positioned from the
  item's integer `offsetTop`, so it sat half a pixel low. The track is 1px taller
  at 14px fonts as a result, which matches the Button heights it was meant to.

  The hairline ring around the track is now an inset box-shadow (light and dark)
  instead of an outer one. The outer ring sat 1px outside the control, so a
  flush `overflow` ancestor (a horizontally scrolling tab row) clipped its
  straight edges and only the rounded corners showed. Call sites that padded
  their scroll box by 1px with a matching negative margin to make room for it
  no longer need to.

## 5.0.0-alpha.27

### Minor Changes

- 8b0aca7: Two state colour roles. `control.on` (+ `control.onFg`) is binary on/off state:
  the Switch track when on, a selected toggle chip, any on/off control. It keeps
  the green Switch already used (#30862D light / #8FC46E dark), so Switch looks
  the same; it now reads `control.on`/`control.onFg` instead of borrowing
  `success.solid`/`success.onSolid`. `mark.starred` is anything the user marked
  to keep (favourites, saved templates, starred items, bookmarks), from the
  yellow hue: #B78100 light (3.41:1 on white, ≥ 3.01:1 on every light layer),
  #E4AC44 dark (≥ 4.72:1 on every dark layer). Rule, in SemanticTokens.mdx and
  Brand & colour usage: binary on/off state uses `control.on`; user-marked items
  use `mark.starred`; never `primary`/black/white or a status colour for state.

## 5.0.0-alpha.26

### Minor Changes

- 420ec96: Toasts no longer look dim, and light-mode toasts carry the same weight.
  The message text (`Toast.Description`) drops Chakra's default `opacity: 0.8`,
  which faded the only line most toasts have in every status and mode. The `success` family (light and
  high-contrast light) is re-tuned to the chroma of the other status families —
  `success-fg` #556344 → #365E22, `success-bg` #E5EDDD → #E3F0D8, `success-border`
  #C5D4B5 → #B8D6A0 — so the success toast no longer reads grey-olive. The
  `neutral` toast outline moves from `border.default` to `border.strong`
  in both modes (high contrast keeps `border.default`, its darker edge there).
  The dark success tokens are unchanged.

## 5.0.0-alpha.25

### Minor Changes

- 87cc7cc: `Switch`: the on state is `success.solid` with a `success.onSolid` thumb
  instead of `primary.main` / `fg.onPrimary`. Both states were black-and-white,
  and dark-mode "on" (a pale pill) read like light-mode "off".

  Theme: light `success.solid` is a clearer green, `#5E7A37` → `#30862D`
  (4.59:1 with white text, was an olive that read as khaki). High-contrast light
  follows through the generator, `#47611D` → `#036805`. Success buttons and
  solid success toasts in light mode change with it.

### Patch Changes

- 87cc7cc: `Switch`: the off state is drawn like an unchecked `Checkbox` — a `bg.surface`
  track with a `border.control` outline and a `border.control` thumb. The old off
  thumb sat on its track at 1.3:1 (light) and 1.4:1 (dark), so you could not see
  which side it was on and an off switch was easy to read as on. Now every off
  part is at least 3:1 (WCAG 1.4.11) in light, dark and high-contrast. The on
  state is unchanged (`primary.main` track, `fg.onPrimary` thumb).

## 5.0.0-alpha.24

### Minor Changes

- 086e854: Toast: the `neutral` status (the default) moves from the inverted tooltip pair
  to the muted ground — `bg.muted` / `fg.default` with a `border.default`
  outline. The ink fill matched `primary.main` (the user's chat bubble) and made
  a plain "copied" confirmation heavier than an error toast. Status toasts are
  unchanged.

## 5.0.0-alpha.23

### Patch Changes

- 0d56e86: Dark mode: `success.bg`, `success.border`, `success.fg` and `success.solid` are
  more saturated, so success toasts, banners, badges and chips read as green instead
  of grey-olive. `success.solid` no longer equals `success.fg`. Light mode is unchanged.

## 5.0.0-alpha.22

### Patch Changes

- 6a7da1d: Links: hover now reads stronger than rest in both modes. `fg.linkHover` is #304760 in light (was #295684; 9.56:1 on white vs 6.50:1 for the resting `fg.link`) and #C5DEF8 in dark (was #8BB7E3, which moved toward the background; now 10.66:1 vs 8.48:1 on `bg.surface`). High-contrast modes follow (#304760 / #C5DEF8). `fg.link` itself is unchanged. `ExpandableText`'s "더 보기" toggle is now underlined like every other link. SemanticTokens docs spell out that links are underlined at rest (1px) and on hover (2px), since link blue against body text is under 3:1.

## 5.0.0-alpha.21

### Patch Changes

- 95433ea: Code: all code blocks now share one Shiki highlighter. Before, every `<Code>` built its own highlighter and compiled all 29 bundled languages, so a chat with many code blocks froze the page (136 blocks made 136 highlighters). Unmounting one block no longer disposes the highlighter the other blocks use. If Shiki fails to load, the block shows plain text and the next block to mount tries again.

## 5.0.0-alpha.20

### Minor Changes

- e26dbe4: Button: new opt-in `focusableWhenDisabled` + `onDisabledClick`. With `disabled`, the button renders `aria-disabled="true"` (and `data-disabled`) instead of the native attribute, so it keeps the disabled look, stays in the Tab order and can explain itself: a press (click, Enter, Space) calls `onDisabledClick` instead of `onClick` and cancels the default action, so `type="submit"` does not submit. `loading` still disables natively. Without the prop nothing changes.

## 5.0.0-alpha.19

### Patch Changes

- f071886: Select·Combobox 의 선택 지우기 × 에서 구분선과 화살표 사이 간격을 × 와 구분선 사이 간격(14px 글자 기준 약 13px)에 맞춘다. 늘어난 만큼 값 영역의 오른쪽 여백도 늘린다.

## 5.0.0-alpha.18

### Patch Changes

- 3602ef2: Dark mode is a neutral charcoal instead of sepia. `inkDark` surfaces, dividers
  and borders (steps 1–7) carry next to no chroma, the dark canvas is `#171717`
  (was `#1F1E1D`), body text is a dedicated off-white `inkDark.fg` `#E8E6E3`
  (14:1, was cream `#F5EDE0`; high-contrast dark `#F2F0ED`), the dark primary/tooltip fill is a warm grey
  `#D6D3CD` (was beige `#E3D7C4`), and `sandDark` keeps well under half its old
  chroma so `secondary.*` reads as a faint warm tint, not brown. Dark
  `action.fg` uses the same off-white (was pure white), so CodeTabs' muted label
  is now `action.fg/80`. In high-contrast dark, `fg.muted` sits midway between
  `fg.subtle` and body text instead of matching `fg.subtle`. Light mode and light
  high contrast are unchanged.

## 5.0.0-alpha.17

### Patch Changes

- 57a8f7b: NavList.Item: with `tooltipPlacement="end"`, an expanded row's tooltip now measures from the whole row, so it no longer covers a trailing action.

## 5.0.0-alpha.16

### Patch Changes

- 5a767ea: Select, Combobox: `ClearTrigger` 에 디자인 시스템 스타일을 입힌다. × 는 12px(`3.5`)·`fg.icon` 으로 펼침 화살표(14px·`fg.muted`)보다 작고 옅게, 버튼은 `8` 크기로 그리고, 화살표와의 사이에 `border.subtle` 구분선을 둔다. × 가 보이는 동안은 값 끝에 × 와 구분선 자리를 비워, 긴 값이 × 아래로 들어가지 않고 말줄임으로 끝난다. 지금까지는 Chakra 기본값이라 21px × 가 화살표보다 컸다. 터치 화면에서는 누르는 영역을 값 쪽으로만 44px 까지 넓히고, 높이는 입력칸 높이에 맞춘다. 아이콘을 넘기지 않으면 `CloseIcon` 을 그리고, 접근 이름은 영어 「Clear value」 대신 provider 언어의 「선택 지우기」로 붙인다. 호출부에서 `aria-label` 을 넘기면 그 값이 우선한다.

## 5.0.0-alpha.15

### Patch Changes

- 616f66d: `Avatar.Group` `max`: the "+N" counter renders as `<span>` elements instead of
  `<div>`s, so a group passed `as="span"` inside a button (a popover trigger) no
  longer gains block content once it overflows. Children you pass in are yours to
  render as spans. Looks the same; the recipe sets the display.

## 5.0.0-alpha.14

### Patch Changes

- 156e17f: NavList.Item: `tooltipPlacement="end"` opens an expanded row's tooltips beside the row instead of above it.

## 5.0.0-alpha.13

### Minor Changes

- 55073ec: NavList: a new `NavList` / `NavList.Item` / `NavList.Group` for side navigation and in-page filter rails. Rows are native links (`aria-current="page"`, `asChild` for `next/link`) or buttons (`aria-current="true"`), with `leadingVisual`, `trailingVisual`, `trailingAction` and `isDisabled`; the current row is ink and bold on `bg.emphasized`. `orientation` takes a per-breakpoint object so a rail can lie down into a sideways-scrolling strip below `md`. Also exports `focusRingInset` / `FOCUS_RING_INSET_SHADOW`, the inset counterpart of `focusRing` for rows in a dense or scrolling list. `isCollapsed` gives the icon-only rail (label as accessible name and tooltip); `tooltip` adds a described-by tooltip, and a truncated label shows itself in full on hover/focus; `target="_blank"` links announce "(새 창 열림)"; the current row carries `data-current` and a horizontal strip scrolls it into view; `trailingActionVisibility="hover"` reveals the trailing action on hover or focus without taking it out of the tab order; `NavList.Group isCollapsible` is a disclosure with controlled or uncontrolled state; `NavList.Skeleton` stands in while entries load.

## 5.0.0-alpha.12

### Patch Changes

- 9c43a0f: Input, Textarea: readOnly 상태에서 마우스를 올려도 테두리 색이 바뀌지 않는다. 읽기 전용 칸은 입력할 수 없으므로 hover 가 편집을 암시하지 않게 한다.

## 5.0.0-alpha.11

### Minor Changes

- 7059a44: New token `disabled.fgGhost` (light `#C2C2C2`, dark `#4A4A4A`) for the disabled label/icon of fill-less ghost buttons. `disabledText` now uses it, so a disabled ghost `IconButton` / `Button` (and `SeeMoreButton`, which renders a ghost Button) no longer looks almost the same as the resting one: `disabled.fg` sat ~1.4:1 from the resting `fg.icon`, the new token ~2.7:1. Filled controls (`disabledControl`) keep `disabled.bg` / `disabled.fg`; the ghost `Select` trigger keeps `disabled.fg` for its value text.

## 5.0.0-alpha.10

### Minor Changes

- 5968ab7: Avatar: the fill now covers the whole circle. Chakra sizes only the avatar
  root, so the colour Avatar painted on `Avatar.Fallback` covered just the glyph
  box (a dark disc with a small light pill around the initial wherever a call site
  also set the root colour). A Logician `avatar` slot recipe now gives the root
  the fill, text colour, `border.subtle` hairline and `overflow: hidden`, and the
  fallback fills the root with its content centred — so `Avatar.Root` +
  `Avatar.Fallback` render correctly bare.
  - Colour comes from `colorPalette`: `Avatar` passes `category.<hue>` (from
    `colorHue` or `hueForName(name)`), or `category.neutral` with no name (also
    the recipe default). New tokens `category.neutral.surface` / `.fg` alias
    `bg.muted` / `secondary.fgStrong`. New helper `avatarColorPalette(name,
colorHue)`; `avatarFallbackColors` is deprecated (still exported).
  - New `variant="logo"`: the light `bg.logo` tile (white, warm cream in dark) with
    `fg.onLogo` initials, for model, chatbot and brand marks. New tokens `bg.logo`
    and `fg.onLogo`.
  - `Avatar.Group` gets `max`: avatars past it collapse into a "+N" counter in the
    neutral pair (Chakra 3 dropped 2.x's `max`).

  Visible change: the root is now filled behind a loaded image too, so a
  transparent PNG/SVG mark on a person avatar sits on the hue. Use
  `variant="logo"` for those. Chakra's `solid` / `outline` variants keep working
  on the category palettes (they fall back onto the same pair), and a Chakra
  palette passed as `colorPalette` (e.g. `blue`) falls back to its `muted` fill.

  Call sites that passed `bg` / `bgColor` / `color` (or a `css` override) to make
  the initials readable can drop them.

## 5.0.0-alpha.9

### Minor Changes

- 938eecb: Built-in strings (Button's 처리 중, SeeMoreButton, Pagination, copy buttons, …) now follow `LogicianProvider`'s `language` instead of always rendering Korean. Outside a provider they stay Korean. An app that wraps in `LogicianProvider` without `language` gets English, the provider's documented default.

## 5.0.0-alpha.8

### Minor Changes

- 8fb7357: Button: a `loading` button with no `loadingText` now shows 처리 중 (translated `processing`) instead of a bare spinner. Pass a verb to name the action, or `loadingText={null}` to keep the spinner-only look.

## 5.0.0-alpha.7

### Patch Changes

- c0d413c: Typography: `keep-all` now applies to Korean only. The Typography components
  (`Text`, `Subtext`, `Caption`, `Subtitle`, `Overline`, `Link`, `H1`–`H5`) no
  longer hard-code `wordBreak="keep-all"`; the global styles set
  `html:lang(ko) { word-break: keep-all }` and every element inherits it.
  Japanese and Chinese text, which has no spaces, wraps instead of
  overflowing; Japanese uses `auto-phrase` (phrase boundaries) where the browser
  supports it. A `wordBreak` passed at a call site still wins.

## 5.0.0-alpha.6

### Minor Changes

- 454e5a9: FormModalFooter: new optional `submitLoadingText`, forwarded to the submit
  Button's `loadingText`. Without it a submitting form footer showed a bare
  spinner, which breaks the Button rule that `loading` needs `loadingText`.

## 5.0.0-alpha.5

### Patch Changes

- 5a3186a: Docs: Foundations / Brand assets page — the BAZE logo (traced geometry, lockup
  proportions, guidebook size and clear-space rules), Base Units around artwork,
  as bullets and links, the black-and-white collage rules and baze.co's motion
  rules, documented from how baze.co and FactChat use them today. Doc-only: no
  component, token or raster asset is added to the package.

## 5.0.0-alpha.4

### Minor Changes

- Theme: data-visualisation colour tokens. `data.1`–`data.4` is the
  single-measure blue ramp that the docs only listed as hex, mode-aware.
  **The numbering is reversed from the old docs table**: that table called
  #48607A "step 1 (largest)"; the token for it is `data.4` — the higher number
  is the larger value. Map by colour, not by the old step number. `diverging.pos.1–3` (blue, above the baseline),
  `diverging.neg.1–3` (orange, below) and `diverging.mid` (neutral step 3, at
  the baseline) are a new ramp for charts against a real baseline (vs plan, vs
  average). New raw group `dataviz.*` carries the values no system-hue step
  covers. In-cell labels are audited in `contrast.test.ts`; `diverging.neg.2`
  takes no in-cell label. Docs: SemanticTokens.mdx, Brand & colour usage, and a
  `Setup/Theme/BAZE Palette → Data Viz` story. No component changes.

### Patch Changes

- Docs: Brand & colour usage gains a "Campaign and event surfaces" section
  (English / 한국어). In-app event pages are product and keep the coral-as-points
  rule, with the prize amount in `action.mark` as the one coral moment; marketing
  pages may use one full-bleed coral band.

## 5.0.0-alpha.3

### Minor Changes

- c4b0bc9: LineGraph: series 1 is now the data blue (`blue.base`) instead of the ink
  `primary.main`, and the remaining series cycle teal → pink → indigo → purple →
  brown → cyan → mint → orange. `seriesColor(index, isDark)` drops the `primary`
  argument.
- 4b921f1: Toast: the `neutral` status (the default) is now inverted — `tooltip.bg` /
  `tooltip.fg`, ink in light mode and cream in dark — so a plain confirmation no
  longer sits white-on-white. Status toasts keep their tints.

### Patch Changes

- dd55f1f: Docs: Foundations / Brand & colour usage page (BAZE colour rules mapped to 5.0
  tokens), a Badge usage page, a component page template, and bilingual
  (English / 한국어) guideline pages. `Actions in feedback surfaces` now uses the
  5.0 Button and status token API. Badge `variant` JSDoc: `info` covers
  well-defined system facts (scope, permission, read-only, New); category-only
  labels use `Tag` `category`.
- f012f1a: Docs: bilingual (English / 한국어) usage pages for Button, IconButton and
  SeeMoreButton, with hidden Do / Don't specimen stories and token tables
  generated from each component's styles. Storybook `variant` / `isDestructive`
  descriptions for Button and IconButton now state what each role is for, and
  SeeMoreButton's `currentCount` / `maxCount` props have JSDoc.
- 538f301: Docs: bilingual (English / 한국어) usage pages for Typography, Table, Tree,
  Code, CodeTabs, CopyableCode, InlineCode, Markdown, Card, Accordion,
  Collapsible, ExpandableText, Avatar, Icon, LineGraph, Masonry, Container and
  Workflow, with hidden Do/Don't specimen stories and generated token tables.
  InlineCode gets its first stories. JSDoc: Card `variant` / `clickable`,
  LineGraph `DataKey.label` (the series name, not the X axis label) and
  `color`, Masonry `horizontalArrangement` (round-robin vs height-balanced)
  and `numCols`; the Table interactive-row story now names the real hover
  token (`primary.wash`).
- d7bdc5f: Docs: bilingual (English / 한국어) usage pages for the feedback components —
  Banner, Toast, Tag, Chip (deprecated → Tag), CountBadge, Loaders, Spinner,
  ProgressBar, RadialProgress, SegmentedProgressBar, ErrorFallback and
  MaxLengthIndicator — with Do/Don't specimens as hidden stories and token tables
  generated from each component's styles. JSDoc for Banner `variant`, ProgressBar
  `size` / `filledTrackColor`, RadialProgress segments and ErrorFallback props now
  describes the 5.0 meaning of each prop.
- b9992cd: Docs: bilingual (English / 한국어) usage pages for the form components: Input,
  Textarea, PasswordInput, PinInput, Select (SelectField, Combobox,
  ComboboxField), Checkbox, Radio, Switch, Slider, DatePicker, MonthPicker,
  FileInput, FileItem, FileList, Form, FormControl, FormLabel and form-library
  integration. Adds a FormLabel story set and a `Components/Form` overview
  story. `FormModalFooter` `submitColorPalette` is marked `@deprecated` in its JSDoc
  (5.0 has no colour axis; only `danger` changes the button).
- e6e03fa: Docs: bilingual (English / 한국어) usage pages for the motion primitives (Appear,
  Reveal, FlyTo, Pulse, Shake, SwapTransition, CountUp, Confetti) and the setup
  utilities (ScaledContext, ColorMode, LogicianProvider), plus a Basic story for
  ColorMode. `ColorModeToggle` now renders its icon wrappers as `<span>`, so the
  button holds phrasing content only; its JSDoc no longer claims it renders
  nothing before mount. Confetti `colors` JSDoc now describes the real defaults.
- cc10b0b: Docs: bilingual (English / 한국어) usage pages for Modal, BottomSheet, Popover,
  Tooltip, InfoSprinkle, Menu, Tabs, Breadcrumb, Pagination and
  SegmentedControl, with Do/Don't specimens as hidden stories and token tables.
  JSDoc: `Pagination` no longer documents a `maxPage` prop (the last page is
  derived from `numTotalItems` / `itemsPerPage`); the `ModalCloseButton` example
  drops the extra `ModalOverlay`; `MenuItem` `variant`, `icon` and `rightIcon`
  are documented.

## 5.0.0-alpha.2

### Minor Changes

- 8ce006e: Select `variant="ghost"` (`SelectField` and `Select.Trigger`): no border at rest,
  `border.control` on hover, the usual focus/open ring, and the red border kept at
  rest when invalid. `SelectField` sizes to its content (`width="auto"`) in this
  variant. For dense settings rows where a column of bordered triggers outweighs
  the card around them; the default `outline` look is unchanged.

### Patch Changes

- 8e6e285: Docs: blue means data and links. Links use `fg.link`; data visualisation
  (usage/share bars, single-measure charts, maps) uses a blue monochrome ramp —
  the step table is in SemanticTokens.mdx and `src/theme/claude.md`.

## 5.0.0-alpha.1

### Minor Changes

- 7693a19: Button `variant="accent"`: a coral fill with a dark label — the coloured call to
  action for marketing surfaces and heroes (one per view). It reuses the `send.*`
  tokens of the IconButton send button; the contrast audit now checks `send.fg` on
  `send.bg` / `bgHover` / `bgActive` as text (4.5:1) instead of non-text (3:1).

## 5.0.0-alpha.0

### Major Changes

- d720624: **5.0 — BAZE palette.** The golden-ratio palette (blue primary, violet
  secondary, cool slate gray) is replaced by the BAZE colour system, and the
  token layer and component variants are redesigned with it. Guide:
  `MIGRATION-5.0.md`; codemod: `codemods/5.0` (`npx jscodeshift -t
node_modules/@mindlogic-ai/logician-ui/codemods/5.0/index.js --parser=tsx src/`).

  Tokens
  - Raw scales `ink` / `sand` / `slate` (12 steps, light + dark), `coral`, and 12
    system hues; semantic steps `neutral.1–12` / `secondary.1–12`; new roles
    `layer.*`, `border.control`, `fg.icon` / `placeholder` / `onPrimary` / `link`,
    `primary.{hover,active,wash,washActive,selected}`, `secondary.{surface,…}`,
    `action.*`, `send.*`, `count.*`, `disabled.*`, `focus.ring`, `info.*`, status
    `{bg,border,fg,solid,onSolid}`, `tooltip.*`, `category.{hue}.*`.
  - High contrast via `prefers-contrast: more`; contrast audit in CI
    (`src/theme/contrast.test.ts`, 4 modes, fails on unregistered tokens).
  - `createLogicianTheme({ neutral: 'ink' | 'slate', secondary: 'sand' })` and
    `LogicianProvider theme`.
  - **Breaking:** raw `blue` / `violet` / `rose` / `gold` / `green` / `gray` /
    `grayDark` (and legacy `purple` / `red` / `yellow` steps) removed. 4.x
    semantic names (`primary.lightest`, `danger.main`, `slate.800`, …) remain as
    deprecated aliases until 6.0; new `no-deprecated-tokens` ESLint rule
    (`@mindlogic-ai/logician-ui/eslint`).

  Components
  - **Breaking:** Button `variant` = `primary · action · secondary · subtle
(default) · ghost · danger` + `isDestructive`; `colorPalette` removed.
    IconButton `variant` = `ghost (default) · secondary · primary · danger ·
action` (coral send). Badge = `neutral (default) · success · warning · danger
· info`. Tag = `tone` + `selected` + `category`; Chip is a deprecated Tag
    alias. Card `gradient` removed. Toast default status is now `neutral`.
  - New: CountBadge; Banner/Toast `neutral`; Modal `headerTone="brand"`;
    PageLoader/SectionLoader `variant="thinking"`; Avatar category-tinted
    fallback (`colorHue`).
  - Disabled controls use fixed `disabled.*` colours instead of opacity; the
    focus ring's inner band follows `bg.canvas`; Link is underlined `fg.link`;
    info states use `info.*` instead of primary.
  - Sand tint (`secondary.surface` / `surfaceStrong`) is an accent, never a
    component background: neutral Badge/Tag, Card `wash`, Banner `neutral`, the
    Modal brand header band, the RangeDatePicker range and the nameless Avatar
    now use neutral surfaces (`bg.muted`, `bg.subtle`, `layer.3`,
    `primary.selected`).
  - LineGraph default series start with `primary.main`, then decorative hues;
    status hues (red/yellow/green/blue) are never defaults. Confetti defaults
    drop the same hues.
  - Loaders expose `role="status"` with translated hidden text only while
    loading (new `label` prop). ModalHeader wires `Dialog.Title` /
    `Dialog.Description` (new `subtitle`). Menu items style `_highlighted`, so
    the keyboard highlight uses role tokens. `toast.update(id, { status })`
    changes the rendered status.
  - Chakra's own colour names (`bg.emphasized`, `border.muted`, `fg.error`,
    `*.inverted`, status `bg/fg/border.*`) resolve to BAZE roles.
  - New `normalizeSemanticOverrides(config)`: roles are `{ _light, _dark }`, so a
    4.x-style `{ base, _dark }` override would lose its light value;
    `LogicianProvider config` applies it automatically.

  Removed exports and changed signatures
  - **Removed:** `tagColorPalettes`, `tagColorPaletteStyles`, `tagColorSchemes`,
    `tagColorSchemeStyles`, `tagVariants`; Chip `colorSchemes`,
    `colorSchemeStyles`, `getChipStyles`, `variants`.
  - **Changed:** `getButtonStyles(variant, isDestructive)`,
    `getIconButtonStyles(variant, isDestructive)`,
    `getTagStyles({ tone, selected, category, interactive })`; `LINK_RAMP`
    entries are plain token strings (no `{ base, _dark }`).
  - Untyped callers passing 4.x Button/IconButton/Badge/Tag/Chip props still
    render (mapped at runtime, one dev warning per combination; lossy
    combinations say so).

## 4.0.0-alpha.44

### Patch Changes

- 05c6b7f: Anchored popups (Menu, Select, Combobox, Popover, Tooltip) open faster: a new
  `presence-anchored` preset retimes them to 200ms in / 100ms out (was 300 / 150).
  Modal, BottomSheet and Collapsible keep `presence` at 300 / 150.
- 05c6b7f: Keyboard focus ring appears instantly (no 150ms fade), and focused Switch /
  Checkbox fills keep their own transition. Moving between open tooltips
  (`data-instant`) no longer replays the enter animation.
- 05c6b7f: Motion cleanups: the checkbox tick draws in 200ms (was 300ms); Accordion
  content opens/closes on the same 300 / 150 clock as Collapsible (was Chakra's
  200 / 200); PageLoader, SectionLoader and GraphErrorBanner use the `feedback`
  preset instead of literal timings, so they honour reduced motion; InfoSprinkle
  drops its literal transition; PageLoader uses `100dvh` and ErrorFallback
  `100svh` instead of `100vh`.
- 05c6b7f: Press and exit feel: Button/`press` scale and every `presence` exit now ease
  out (`emphasized`) instead of `standard`; IconButton's press transitions like
  Button's instead of snapping; the Radio dot grows from `scale 0.25` + fade
  instead of from `scale 0`.

## 4.0.0-alpha.43

### Patch Changes

- 34747c4: A disabled `Button` or `MenuItem` no longer shows the pointer cursor.

  Both set `cursor="pointer"` as a style prop. Chakra emits style props outside its
  cascade layers and the recipe's disabled cursor inside `@layer recipes`, so the
  pointer always won and a disabled control read as clickable. The disabled
  cursor (`not-allowed`) now sits beside it. On `Button` it is merged with the
  call site's `_disabled` the way `_hover`/`_active` already are, so a call site
  that styles its disabled state does not lose the cursor.

  A `loading` Button (which Chakra also disables) shows `progress` instead: it is
  working, not forbidden.

  `_hover`, `_active` and `_disabled` from the call site are now deep-merged with
  the variant's own (`mergeCss`), so a nested condition such as `_dark` adds to
  the variant's instead of replacing it — e.g. `lift`'s dark-mode hover shadow
  survives a call site's `_hover={{ _dark: … }}`.

## 4.0.0-alpha.42

### Patch Changes

- b749205: No more iOS zoom on focus: `Combobox.Input` takes `noZoomOnFocus` (16px on
  touch).

## 4.0.0-alpha.41

### Patch Changes

- Input, Textarea and Select `size="lg"` (and Input/Textarea `xl`) now render at 16px on desktop (14px on phones) instead of the same 14px as `md`. Select `lg` drops to the same height as Input `lg`, and `lg` inline padding is 12px instead of 16px. `xs`/`sm`/`md` are unchanged, so call sites that do not pass `size` render exactly as before.

## 4.0.0-alpha.40

### Major Changes

- bae01bf: feat(PinInput)!: replace `react-pin-input` with Chakra UI v3's built-in `PinInput` compound, removing the legacy class-component dependency that crashed under React 19 (removed `findDOMNode` / legacy context APIs).

  ## Breaking Changes

  The component is rewritten on top of Chakra v3 (Ark UI / Zag) and the public prop surface is slimmed down. Props removed entirely:
  - `initialValue` — use the controlled `value` prop instead
  - `inputMode` — derived automatically from `type`
  - `inputStyle`, `inputFocusStyle` — replaced by internal styling that matches the logician-ui `Input` component (gray.400 default, primary.lighter hover, primary.main focus, danger.main invalid)
  - `secret`, `secretDelay` — masking is no longer exposed; consumers can opt back in via Chakra v3 primitives if needed
  - `regexCriteria` — covered by the new `type: 'numeric' | 'alphanumeric' | 'alphabetic'`; for custom validation, filter inside `onChange`
  - `validate`, `autoSelect`, `focus` — handled by Zag's default behavior in Chakra v3
  - `ariaLabel` — labeling is delegated to the surrounding `Field.Root` / `Field.Label` composition, or via `inputProps={{ 'aria-label': ... }}` on the hidden form input

  `onChange` signature changed:
  - Before: `(value: string, index: number) => void`
  - After: `(value: string) => void`

  Default value changes (consumers must opt in explicitly):
  - `autoFocus` now defaults to `false` (was `true`)
  - `otp` is now an explicit prop and defaults to `false`

  New props:
  - `type: 'numeric' | 'alphanumeric' | 'alphabetic'` — replaces the `isNumberOnly` boolean; default `'numeric'`
  - `onComplete: (value: string) => void` — fires when all pins are filled
  - `invalid: boolean` — triggers danger.main border styling, matching the `Input` component
  - `inputProps?: InputHTMLAttributes<HTMLInputElement>` — forwarded to the underlying hidden `<input>` (the form-submission element). Use this for `name`, `aria-label`, `data-testid`, and any other attribute that targets the PinInput as a single logical input.

  The component now also forwards refs to the hidden `<input>` via `forwardRef`, so it works with `react-hook-form`, `Formik`, and any form library that registers refs against the value-bearing input.

  `PinInputProps` now extends Chakra's `PinInput.RootProps` (with conflicting members omitted), so `mask`, `blurOnComplete`, `selectOnFocus`, `pattern`, `name`, `colorPalette`, `size`, and `variant` are available without us having to curate them. The previous explicit `style` prop has moved to the Chakra Root via this inheritance — if you were passing layout styles to the cell container, wrap the component in a `<Box display="flex" ... />` or use `<PinInput.Control>` directly.

  ## Migration

  ```tsx
  // Before
  <PinInput
    length={6}
    initialValue={code}
    onChange={setCode}
    isNumberOnly
    inputStyle={{ borderRadius: 8 }}
  />

  // After
  <Field.Root>
    <Field.Label>{t('verification_code')}</Field.Label>
    <PinInput length={6} value={code} onChange={setCode} otp autoFocus />
  </Field.Root>
  ```

  The `react-pin-input` package is removed from dependencies.

## 4.0.0-alpha.39

### Patch Changes

- f3e7834: Use `lodash/merge` deep import instead of the full `lodash` package so consumers only bundle the merge function

## 4.0.0-alpha.38

### Minor Changes

- bcd386b: Toast: add an `action` slot, and document how actions belong in feedback surfaces.

  `useToast()` options and `<Toast>` take `action?: { label: ReactNode; onClick: () => void }`. It renders under the description through `Toast.ActionTrigger` as a text action in the toast's status color (`danger.dark` on error, `primary.dark` on info, …), bold, with no border or fill and the same hover tint as the close ×. A negative left margin equal to its padding lines the label up with the description. Clicking it calls `onClick` and dismisses the toast. New `actionStyles` (per status) is exported next to `closeButtonStyles`.

  When an action is set and `duration` is not given, `useToast` now defaults the duration to **8000ms** (`TOAST_ACTION_DURATION`) instead of 5000ms (`TOAST_DEFAULT_DURATION`). An explicit `duration`, including `null`, still wins, and toasts without an action are unchanged.

  Chakra's own `toaster.create({ action })` is rendered the same way. Its `onClick` is not called twice.

  New Storybook page **Guidelines / Actions in feedback surfaces** (`src/guidelines/FeedbackActions.mdx`) sets out the rules: text actions in toasts and banners, buttons only in panes and dialogs; the action takes the container's status color; one action per toast with dismiss on ×; no copy that repeats the action, ≤ 2 lines; the fix is the ink primary in a pane; 8s for toasts with an action. Callers that put a `<Button>` inside `description` should move it to `action`.

## 4.0.0-alpha.37

### Minor Changes

- 871b00b: Workflow: add nodes without drag-and-drop through `useWorkflowActions()`, and render content beside the selected node with `renderSelectedNodeToolbar`.

  `useWorkflowActions()` (call it from a component rendered inside `<Workflow>`) returns `addNode(kind, target, options?)`, `getAddAfterSource(nodeId)` and `canAddAfter(nodeId)`. `addNode` builds the node with the same helper the palette drop now uses (`{kind}_{N}` id; `defaultConfig` → `localizeDefaults` → `hostDefaults`), places it per `target` — `{ after: nodeId }` to that node's right, wired from its first free exit (no edge into a Note, from a taken exit or when `canConnect` / the connection rules say no; a node with no free exit falls back to the centre), or `{ at: 'viewportCenter' }` unconnected — then selects the new node and pans to it. Node and edge land as one history step, so one undo reverts both. It returns `{ nodeId, edgeId | null }`, or `null` when read-only, the kind is unknown or its id is taken. `options.inspector` is `'follow'` (default), `'open'` or `'close'`.

  `renderSelectedNodeToolbar?: (node: GraphNode) => ReactNode` on `<Workflow>` renders host content beside the selected node's exit side in screen space (React Flow's `NodeToolbar` underneath), so hosts no longer import `@xyflow/react` to place a "+" button.

  **Behaviour change:** a node dropped from the palette now gets a sequential `{kind}_{N}` id (`agent_3`), the same scheme duplicate and paste already used, instead of `{kind}_<uuid>`. Existing ids are untouched. `nextNodeId` also escapes the kind now, so namespaced kinds (`math.add`) count only their own ids.

## 4.0.0-alpha.36

### Minor Changes

- 634580c: Add `BottomSheet` — a sheet that rises from the bottom edge, rests on snap points and can be swiped away.

  Built on Ark UI's `Drawer` (zag-js), not Chakra's `Drawer`: Chakra's wraps Ark's _Dialog_, so it has no swipe, snap points or grabber. Flat exports in the shape of `Modal`: `BottomSheet` (root + portal, overlay included unless `modal={false}`), `BottomSheetContent` (positioner + panel + grabber, `showGrabber` defaults to `true`), `BottomSheetHeader` (children become the title the panel's `aria-labelledby` points at), `BottomSheetBody` (the scroll container), `BottomSheetFooter`, `BottomSheetCloseButton`, `BottomSheetOverlay` and `useBottomSheetContext` (Ark's drawer API). `BottomSheetProps` is Ark's `Drawer.RootProps` plus `portalProps`, so `snapPoints`, `defaultSnapPoint`, `swipeDirection`, `closeThreshold`, `swipeVelocityThreshold`, `preventDragOnScroll`, `modal` and `closeOnInteractOutside` pass straight through.

  Styled through a slot recipe (`bottomSheetSlotRecipe`, also exported) on semantic tokens: `bg.surface` panel, top radius only, `85dvh` cap, `env(safe-area-inset-bottom)` padding, open/close on the shared `presence` clock and a plain fade under reduced motion.

  **`@ark-ui/react` is now a peer dependency (`^5.39.0`).** It used to arrive only transitively through Chakra; `Drawer` first ships in Ark 5.39, which is the version Chakra 3.37 pins. Apps on Chakra ≥ 3.37 already have it. On an older Chakra, add `@ark-ui/react@^5.39.0` and let the package manager dedupe it so Chakra and the sheet share one copy.

## 4.0.0-alpha.35

### Minor Changes

- f0cdef3: Flatten `Card`'s clickable hover and replace the `gradient` variant with `wash`.

  `clickable` used to answer hover with `boxShadow: 'lg'`, a lift that said the
  card floats. The hover is now flat: the ground steps to `bg.subtle` and the
  border darkens to `border.strong`. Both tokens invert, so the state reads in
  dark mode, and nothing casts a shadow. A consumer that passes its own `_hover`
  still merges over this baseline.

  `variant="gradient"` painted a 180deg `bg.subtle` → `bg.surface` wash with a
  `primary.light` border. It is now `variant="wash"`: a flat fill one tier off
  the page (`bg.subtle` in light, `bg.muted` in dark, where `bg.subtle` is too
  close to the card surface to read) with a `border.default` hairline, for a
  block that summarises or concludes.
  `gradient` remains as a deprecated alias that renders the same, so existing
  call sites keep compiling and simply go flat; migrate them to `wash`.

## 4.0.0-alpha.34

### Major Changes

- 178d448: Flip `Modal`'s `fullScreenOnMobile` default from `true` to `false`.

  A full-screen takeover on a phone suits long or immersive content — a file
  picker, a course switcher — but most modals are confirm dialogs and short
  forms, and for those the takeover removes the "this is dismissible" cue and
  reads as a navigation. The mobile-native shape for that content is a dialog
  that keeps its edges, which is what `false` gives (horizontal `mx: 4`).

  Breaking for consumers: every `<Modal>` that did not pass the prop was
  full-screen on mobile and now is not. Pass `fullScreenOnMobile` explicitly
  where the takeover is intentional. Call sites that already pass
  `fullScreenOnMobile={false}` are unaffected and can drop the prop.

## 4.0.0-alpha.33

### Minor Changes

- aa1d6c3: Add a `./styles` entry point for pure style objects.

  The root entry pulls in every component, and with them side-effect CSS imports
  such as `katex/dist/katex.min.css`. A bundler handles that; a plain Node loader
  does not. So a consumer's unit test that imported a style constant from the root
  failed to load the module at all:

  ```
  TypeError: Unknown file extension ".css" for .../katex/dist/katex.min.css
  ```

  That is how `noZoomOnFocus` landed: it is a two-line style object, but reaching
  it cost the whole design system, and four test files in the first consuming app
  stopped loading. Importing a style object should not carry the component graph.

  `@mindlogic-ai/logician-ui/styles` now exposes those objects on their own,
  mirroring the existing `./icons` entry. Everything re-exported there stays free
  of runtime imports — types only — so the entry brings in nothing but the objects.
  The same names remain on the root entry, so existing imports keep working.

## 4.0.0-alpha.32

### Minor Changes

- 2d6b472: Add `noZoomOnFocus` and apply it to `Input` and `Textarea`.

  iOS Safari zooms the viewport when a focused editable host computes to a
  font-size under 16px. The only ways to suppress that are `maximum-scale=1` and
  `user-scalable=no`, which also remove pinch-zoom and fail KWCAG 2.2 8.2.1, so
  the control has to meet the threshold instead.

  Being under it was the default rather than the exception: `html` is 14px and
  Chakra's input recipe maps `size="sm"`/`"md"` onto the `sm`/`md` textStyles,
  which this theme defines as `{ base: '0.875em', md: '1em' }` — the `base` arm is
  the phone, so a control rendered _smaller_ there than on desktop (12.25px
  against the 14px root).

  `Input` and `Textarea` now merge `noZoomOnFocus` first, so it is a default a
  call site can still override; `PasswordInput` composes `Input` and inherits it.
  Scoped with `@media (pointer: coarse)` rather than a width breakpoint — a width
  rule misses touch devices above the breakpoint (iPad portrait is exactly 768px)
  and catches devices that never zoom (a desktop user at 200% browser zoom has a
  ~640px viewport, where enlarging form controls pushes wide tables off-screen).

  `Select` and `PinInput` deliberately do not take it: `Select` is a listbox whose
  visible trigger is a `<button>`, and `PinInput` wraps `react-pin-input`, which
  takes an inline `style` object that cannot carry a media query.

  Exported so consumers can apply the same rule to editable surfaces the design
  system does not own — a Lexical `contenteditable`, a bare Chakra `Input`, or OTP
  boxes built on `ChakraPinInput`.

  **Consumer-visible change**: on coarse-pointer devices, `Input` and `Textarea`
  text renders at 16px instead of the 12.25px the `base` textStyle arm produced.
  Desktop rendering is unchanged.

## 4.0.0-alpha.31

### Patch Changes

- fccaf0b: Dark-mode row state tints (`bg.selected`, `bg.invalid.subtle`, `bg.highlighted`) are now lighter than the row surface instead of darker.

  They mirrored `primary.lightest` / `danger.lightest` / `warning.lightest`, whose dark arm is the `900` step of each ramp. `blue.900` is darker than `bg.surface`, so a selected table row rendered as a navy block sunk below its neighbours. Each tint now mixes the family's `200` step 20% into `grayDark.1400`: one step lighter than the surface, `fg.default` stays above 8:1 on it, and a tenant that restages `blue` still gets its own hue. Light mode is unchanged.

## 4.0.0-alpha.30

### Patch Changes

- 268fdcc: `Pulse` and `Shake` replay without throwing away what they wrap.

  Both restarted their animation by changing the React `key`, which is the
  cheapest way to replay a CSS animation and also the most destructive: a new key
  is a new element, so the entire subtree is discarded and rebuilt. The cost was
  never stated because it was never noticed — measured now, a replay moved
  keyboard focus to `<body>`, reset uncontrolled inputs, and restarted any child
  animation mid-flight.

  `Shake` is the worst case and the reason this is a defect rather than a
  documented trade-off: it fires on a refusal — a wrong answer, an invalid field —
  which is exactly when someone is mid-interaction. It took the keyboard away from
  the person it had just told no.

  They now alternate between two byte-identical keyframes (`pulse-pop` /
  `pulse-pop-alt`, `shake-x` / `shake-x-alt`). A CSS animation restarts when its
  `animation-name` changes, so the replay is the same and the DOM is untouched.
  The extra keyframe pair is the whole price.

  No API change: `trigger` and the first-render latch behave exactly as before.

- 21b958f: Fix `SwapTransition` freezing its children, and swallowing the caller's layout.

  Two defects from the component's first release, found by looking at a real
  screen rather than by any check that passed on it. Both come from the same
  mistake: a component that stands between a caller and its own subtree has to be
  **transparent**, and this one was not — in either direction.

  **It rendered a copy of `children`, not `children`.** The subtree was held in
  state and refreshed from an effect keyed on `transitionKey`, so a re-render
  carrying new children under the _same_ key never reached the screen. Any content
  that updates without changing its key — which is most content — was frozen at
  whatever it looked like when the key last changed. In the product this was a
  quiz option that would not select: the state changed, the pixels did not, and
  the screen read as dead.

  **It put an extra element between the caller's props and the content.** The two
  states were stacked in a grid cell, one level in from the box that receives
  `{...rest}`. A caller filling a column — `display="flex" flex={1} minH={0}`, the
  shape a full-height pane needs — had its sizing land on an ancestor of the
  content, so the pane collapsed to content height and the action bar below it
  rode up with dead space beneath. The cell bought nothing: the two states are
  mutually exclusive and never on screen together.

  Now one box, rendering `children` directly. The only thing still held is a
  single snapshot of the outgoing subtree, for the length of the exit — that much
  is unavoidable without an animation library, since React has already been told
  to render the new content while the old still has to leave.

  `animateInitial` was broken too and is fixed by the same change.

  `SwapTransition.test.tsx` pins all three. Each fails against the previous
  implementation, which is the property that makes them worth having.

## 4.0.0-alpha.29

### Patch Changes

- 6913f8e: The vertical tab's selected rail follows the label to ink.

  Follow-up to the ink selection change in 4.0.0-alpha.28. That release moved the
  selected tab's label and the horizontal underline to `fg.emphasized`, but the
  VERTICAL rail draws its own 2px indicator in `verticalSelectedStyles._before`
  rather than reading `TAB_RAMP.indicator` — so it stayed `primary.main`, leaving
  an azure bar beside an ink label in both modes. That is precisely the
  half-migrated look the change existed to remove.

  It now reads through `TAB_RAMP.indicator`, so the two orientations cannot drift
  apart again.

## 4.0.0-alpha.28

### Minor Changes

- cdb4a91: Neutral `solid` buttons and selected tabs move to ink, fixing a contrast bug.

  **`colorPalette="neutral" variant="solid"` failed AA in both modes.** A white
  label on `gray.700` measures **4.12:1** in light, and because the semantic gray
  scale inverts, the same token resolves to `grayDark.fg700` in dark and the label
  lands at **3.15:1**. It was the only palette × variant combination in the system
  below the 4.5:1 text gate, and the worse arm was the one nobody screenshots.

  Darkening one step does not fix it — `gray.800` is 5.32:1 in light but **3.08:1**
  in dark, because darkening the light arm lightens the dark one. A neutral fill
  has to _invert_, not shift, so it now uses the existing `bg.inverse` /
  `fg.inverse` pair: ink under a near-white label on a light page, brand paper
  under an ink label on a dark one (**15.11:1** / **15.88:1**, with the fill itself
  15.49:1 / 16.36:1 clear of its canvas). Hover and active move to `gray.1200` /
  `gray.1100`, which step away from the resting fill in whichever mode is live.

  Side effect worth knowing: this makes neutral `solid` the system's **ink
  action** — the one high-emphasis fill with no hue — without opening a new
  variant.

  **Selected tabs now use `fg.emphasized` instead of `primary.main`.** A selected
  tab is a place, not a value: it answers "where am I", so it is carried by ink and
  weight rather than the brand hue, leaving colour to mean what a control _does_.
  This also retires the defect the old ramp was written around — `primary.main` was
  4.59:1 on the dark page but **4.19:1** on a raised surface, so a tab list passed
  every full-page scan and failed the first time it rendered inside a modal. The
  indicator moves with the label, and the vertical rail's selected fill moves from
  `primary.extralight` to `bg.muted`.

  Form controls are untouched: `Checkbox`, `Switch`, `Banner` and the rest keep the
  brand hue, because a checkbox is a value rather than a place. `primary.main`
  itself is not re-pegged.

  Consumers using neutral `solid` buttons or `Tabs` will see these changes
  automatically.

## 4.0.0-alpha.27

### Major Changes

- b63e961: `ExpandableText` clips by lines and animates open.

  **Breaking: `charLimit` is gone, replaced by `lineClamp` (default 3).** The old
  prop counted characters, which meant the collapsed and expanded states were two
  different node trees — the component swapped one for the other, and everything
  below jumped in a single frame. This is text someone is part-way through
  reading, so a jump costs them their place.

  Both states now render the same children and only the clipping differs, which is
  what makes the height animatable at all. Opening and closing run on `travel`.

  ```tsx
  -(<ExpandableText charLimit={100}>{text}</ExpandableText>) +
  <ExpandableText lineClamp={3}>{text}</ExpandableText>;
  ```

  `charLimit` still type-checks and is ignored, so nothing breaks at build time —
  but any call site passing it will show three lines rather than its old character
  budget, and should be revisited.

  Two details worth knowing if you touch this:

  **Not `-webkit-line-clamp`.** It would put an ellipsis on the cut line, but under
  a clamp `scrollHeight` collapses to the clipped height — which is the only way to
  ask whether anything is hidden, so the link that opens the text could never
  appear. A `max-height` of whole `lh` units cuts on the same line boundary, keeps
  the measurement honest, and is the thing being animated anyway.

  **The height settles back to `none`,** not to the measured pixel count, so a
  later reflow (a resize, a font swap) is not trapped under a stale number. Closing
  therefore pins the height it is leaving for one frame before releasing it, since
  `none` cannot be interpolated from.

### Minor Changes

- 3be33d4: `Button` gains an opt-in `lift`.

  ```tsx
  <Button colorPalette="primary" variant="solid" lift>
    시작하기
  </Button>
  ```

  Raises the button 1px toward the pointer on hover with a shadow under it;
  pressing sets it back down, underneath the existing `scale` press. Off by
  default and deliberately not a house style — a lift is emphasis, and a row of
  six buttons all lifting is noise. Reach for it where one button is the point of
  the screen.

  The shadow is a `filter: drop-shadow`, not a `box-shadow`. The keyboard focus
  ring is a box-shadow, and Chakra emits `:hover` _after_ `:focus-visible`, so a
  box-shadow here would have taken the ring off any button that was focused and
  hovered at once — a real accessibility regression that looks like nothing in
  review. A different property cannot collide with it, and it follows the border
  radius for free. It deepens in dark mode, where a black shadow does nothing.

  `translate` and `filter` joined the button's transition list unconditionally: a
  property nobody changes costs nothing, and leaving them out would make the
  opt-in jump rather than move.

- 7f0eb3d: Add the motion layer: a timing scale, a seven-preset vocabulary, and eight
  primitives.

  There was no timing layer, so every animated surface invented its own numbers —
  `Button` over `0.25s`, `ProgressBar` over `0.3s`, `Tree` over `0.15s`, with
  nothing tying them together. Nothing here changes an API a consumer types
  against except where noted, so the thing to check after upgrading is **feel**.
  `Theme/Motion` in Storybook is the reference.

  ## The scale

  Durations are prefixed (`motion.instant` / `motion.press` / `motion.base` /
  `motion.slow` / `motion.slower` / `motion.celebrate.*` / `motion.loop.*`) rather
  than merged into Chakra's. Chakra already defines `fast` (150ms), `slow` (300ms)
  and `slower` (400ms), and our `slow`/`slower` mean 500ms/700ms — redefining them
  would silently retime every Chakra component that reads them (`dialog`, `drawer`
  and `progress` all do), so a Modal backdrop would start fading over 500ms
  because a reward flight wanted that duration. **A shared library must not change
  the meaning of a token it did not define.** For 150ms and 200ms there are
  deliberately no `motion.*` tokens: Chakra's `fast` and `moderate` already cover
  them exactly, and two names for one number is worse than remembering which scale
  to reach into.

  Easings (`standard` / `emphasized` / `overshoot`) need no prefix — Chakra's are
  `ease-in` / `ease-out` / `ease-in-out` / `ease-in-smooth`, so nothing collides.

  Raw values are exported too (`MOTION_DURATION_MS`, `MOTION_DURATION_S`,
  `MOTION_EASE`, `MOTION_EASE_CSS`) for animation tech that cannot read a CSS
  variable, plus `cubicBezier(curve)` for motion JavaScript has to drive frame by
  frame — without it a count-up beside a card reaches for an `easeOutCubic` off
  the internet and lands on a different curve from the card.

  ## The vocabulary — seven presets, and seven is the policy

  Components pick a preset **by intent** and the timing comes with it. They live
  in `theme.animationStyles`, the same composition slot `textStyles` uses, so they
  apply like a text style and a consuming app can remap one from its own config:

  ```tsx
  <Switch.Thumb   animationStyle="spring" transitionProperty="translate" />
  <Progress.Range animationStyle="travel" transitionProperty="width" />
  ```

  `press` (contact) · `feedback` (hover and state) · `travel` (moving to a new
  position) · `spring` (a physical flip, or two things crossing) · `presence`
  (a part with both an open and a closed state) · `stagger` (siblings arriving in
  sequence) · `composite` (the escape hatch, for an element needing two clocks).

  **That is the whole list, and the count is deliberate** — twenty presets is the
  same as none. Six motions that had exactly one caller moved _out_ of the shared
  layer and next to that caller instead: `spin` → `Spinner.styles.ts`,
  `indeterminate` → `ProgressBar.styles.ts`, `checkmarkDraw` →
  `Checkbox.styles.ts`, `dotPop` → `Radio.styles.ts`, the Ark indicator hatch →
  `SegmentedControl.styles.ts`, and the Modal's two keyframes →
  `Modal.styles.ts`. Rendered output is unchanged; every one was measured in a
  browser before and after. The duration tokens they read stay global — that is
  the scale, and only the _composition_ was local.

  Two things are baked into the preset definitions rather than left to each
  component:
  - **`transitionProperty` defaults to `none`.** CSS defaults it to `all`, so a
    preset without one would quietly animate every property on the element —
    which is the bug `Button` had, moving a call site's width and padding on
    hover. Forgetting the prop now means nothing moves, which is _visible_.
  - **Reduced motion.** "Anything that animates must honour
    `prefers-reduced-motion`" is a policy, not a per-component decision; written
    by hand it was already spread across 13 places, and the 14th component is the
    one that forgets. Loops are the exception and do not zero out — a frozen
    spinner reads as a dead request, so it slows instead.

  ## presence — leaving takes half as long as arriving

  An enter has to be _read_. An exit has already been decided, so every
  millisecond the leaving element still owns the screen is a millisecond of
  waiting. **300ms in on `emphasized`, 150ms out on `standard`**, applied to
  `Menu`, `Popover`, `Tooltip`, `Select`, `Combobox` and `Collapsible`, all of
  which were on Chakra's defaults: near-symmetric (`Tooltip` 150/150) or so short
  leaving that the surface reads as cut off rather than dismissed (`Select` 50ms,
  `Combobox` `0s`). **Enters lengthen from 150ms to 300ms — the visible half of
  this change, and the one worth judging in Storybook.** `Modal` already had the
  ratio and now reads the preset rather than restating the numbers.

  The preset declares only the clock, never `animation-name`. That is what lets
  one preset sit on seven unrelated parts: the menu keeps sliding from its
  trigger, the popover keeps scaling from its origin, the collapsible keeps
  interpolating the height Ark measures. A test walks the vocabulary and asserts
  that any preset declaring `_open` declares `_closed`, and that the closed
  duration _resolves_ to strictly fewer milliseconds — the ratio is enforced, not
  remembered.

  Not applied to `Toast`: Chakra moves it with a `transition` shorthand rather
  than a keyframe, so an `animation-*` clock lands on it and does nothing at all.
  Shipping the prop would have looked applied and changed nothing.

  ## stagger — CSS only, enter only

  `staggerProps(index)` sets one inline custom property; the preset owns the
  keyframe, duration, curve and cap. No JS timers, no wrapper component — a
  wrapper needs a DOM node, and an extra element inside `Menu.Content` is not
  free, since Ark walks those children for typeahead and roving focus.

  **The cap is the point.** Uncapped, the delay is linear in the index, so the
  fortieth row arrives 1.4s after the first — not staggered, late. Six steps of
  35ms tops out at 210ms and everything past the sixth item arrives together,
  which nobody notices.

  It is an `animation-delay`, not a `transition-delay`, deliberately: a transition
  delay applies to every _later_ property change on the element, so a hover would
  wait its index out and a filter keystroke would re-deal the whole list.

  Opt-in on `Menu.List`, `SelectField` and `FileList`. Deliberately not wired on
  `ComboboxField` (options remount on every keystroke — the failure mode above),
  `Toast` (they arrive one at a time), `Tree` (child composition belongs to the
  call site, so the library cannot know the index), and `Masonry` / `Table` (long,
  virtualizable, re-sorted on click).

  ## What moves differently
  - **Button** splits the press out of its blanket transition — `all` at a flat
    `0.25s` put the press on the same clock as a colour change. The press is now
    the individual `scale` property rather than `transform: scale()`, which used
    to _replace_ a transform the call site had set for positioning.
  - **SegmentedControl** runs on house timing rather than Ark's 150ms default.
    Ark writes that part's `transition-*` **inline**, and an inline declaration
    beats any class rule — which is why `transitionDuration` as a prop never
    reached it. Retiming goes through the custom properties those inline `var()`s
    read.
  - **Switch** gives the thumb `overshoot`, the only curve that survives ~16px of
    travel, because it reverses direction.
  - **Checkbox** strokes its tick on rather than flashing it, 60ms after the box
    fills, so the two read as "pressed" then "confirmed".
  - **ColorModeToggle**'s icons rotate through each other instead of being swapped
    by a ternary. The page-wide colour flip stays instant.
  - **ProgressBar** drops `ease-in-out` for `emphasized` — easing in is a fiction
    for a value that only moves one way — and gains `indeterminate`, for work with
    no denominator.
  - **Spinner**'s hardcoded `0.65s` is now `motion.loop.turn`, the same 650ms.

  Folding onto the presets also normalised timings that had drifted: the same "a
  colour changes on hover" was written with four different easings across four
  files. `Card` hover now runs at 150ms rather than 300ms, `ColorModeToggle` at
  300ms rather than 500ms, `FileInput` at 150ms rather than 200ms.

  ## Eight primitives

  FactChat had built its own motion layer — `src/components/motion/`, seven
  components on a duplicated copy of these tokens, all of them on framer-motion.
  Rebuilding them here answered a question the vocabulary alone could not: what
  does the scale actually hold once real motion goes through it?

  **`Pulse`** pops once when `trigger` changes. **`Shake`** is its counterpart and
  refuses; keep them apart, because a shake used as emphasis reads as an error.
  Both replay through a changed `key` — a new element runs its animation from the
  top, the same trick `stagger` uses to replay on reopen.

  **`Appear`** brings an element in on mount. It is the third of three entrances
  and the one to reach for last: if the element can close, `presence`; if siblings
  arrive with it, `stagger`; otherwise this. **`Reveal`** opens a block out of
  nothing through `grid-template-rows: 0fr → 1fr` rather than measuring a height.
  **`FlyTo`** arcs a ghost between two measured rects. **`Confetti`** bursts.
  **`CountUp`** counts. **`SwapTransition`** slides one piece of content out and
  the next in, and is the only one keeping React state — the outgoing subtree has
  to stay on screen long enough to leave while React has already been told to
  render the new one. Fifteen lines holding one child through one exit.

  **No framer-motion.** It stays a devDependency.

  Each primitive's TSDoc states what it adds to the DOM, since it varies: `Pulse`,
  `Shake` and `Appear` wrap children in one `div`; `Reveal` and `SwapTransition`
  in two; `FlyTo` portals and adds nothing in place; `Confetti` is an overlay and
  `CountUp` is itself the `<span>`.

  The scale gained `motion.celebrate` — `burst` (900ms) and `fall` (1800ms) —
  split for the reason `loop` splits into `turn` and `sweep`: the period is set by
  how far the thing travels. Everything below it answers "how long until the
  interface responded", and its ceiling was `slower` (700ms) because past that a
  response reads as a wait. A celebration inverts that; it exists to be watched.
  Both codebases had already written the literal.

  `Confetti`'s default colours are literal hex, the one place here deliberately
  off the palette. Semantic tokens mean things, and raining the error red over
  "payment complete" says something the screen does not. The palette is also built
  for interface legibility — average lightness 47%, three of five in the blue
  range — so fifty pieces of it read as a chart legend falling. The cost is stated
  rather than hidden: these do not follow a re-theme and do not adapt to dark
  mode. `colors` is a prop for apps that need their own.

  ## Three lint rules, because types cannot do this

  Chakra declares the prop as
  `ConditionalValue<UtilityValues["animationStyle"] | CssVars | AnyString>`, so
  `AnyString` accepts every typo and `ConditionalValue` accepts every array —
  both compile, and both then do something other than what was written. A typo
  does nothing at all; an array is read as **responsive breakpoints**, one motion
  below `sm` and another above, which is the mistake that looks correct on the
  machine that wrote it.

  So `animationStyle` now rejects a name outside the vocabulary, rejects the array
  and breakpoint-object forms, and rejects a transition preset with no
  `transitionProperty` to scope it. All three were run across the library first to
  confirm zero false positives, and `motionGuards.test.ts` lints the cases through
  ESLint and asserts which report — so the rules cannot be deleted in an unrelated
  cleanup without something failing.

  ## Three transitions that were declared but never played

  All for the same reason: invalid CSS is dropped silently, so the code read as if
  it animated.
  - `Card` set `transitionDuration="normal"`, a Chakra v2 token that no longer
    exists in v3. It fell through as a literal, `transition-duration: normal` is
    not valid CSS, and the declaration was discarded — the card's hover changed
    instantly.
  - `FileInput` set `transition="ease-in"` — a shorthand with a timing function
    but no duration resolves to `0s`, so the `_groupHover` fade snapped in one
    frame.
  - `SectionLoader` set `transition="0.3 opacity ease"` — the missing `s` made the
    value unparseable and the whole declaration was dropped. Its sibling
    `PageLoader` has the same line written correctly.

  `Card` and `FileInput` also gain `_motionReduce`, since both now actually
  animate.

  ## New exports

  The eight primitives, `staggerProps`, `cubicBezier`, and from the theme:
  `durations`, `easings`, `animationStyles`, `MOTION_DURATION_MS`,
  `MOTION_DURATION_S`, `MOTION_EASE`, `MOTION_EASE_CSS`, `MOTION_STAGGER_MAX`,
  and the `MotionDurationToken` / `MotionEaseToken` / `MotionStyleToken` types.

  `keyframes` is deliberately **not** exported — it is registered with the theme
  and referenced by name in CSS, so a consumer never needs the object, and
  exporting it would invite redefining a keyframe under a name we do not own.

- 0bceb74: `CopyableCode` confirms a copy without moving under the cursor.

  A button whose label changes is a moving target. "복사" → "복사 완료" widened the
  button by 28px, and because it sits against the right edge of the code block it
  grew _leftwards_ over the code the instant it was clicked — under the cursor that
  had just clicked it.

  Both labels now render into the same grid cell, so the box is always as wide as
  its widest state and the inactive one stays in the layout holding that width,
  transparent and `aria-hidden`. Sizing this way rather than with a hand-tuned
  `minW` matters for a translated product: the longest string is rarely the one you
  measured, and `Copy completed` is nearly three times `복사`.

  The swap runs on two clocks: opacity clears over `fast` so the outgoing label is
  not read through the incoming one, while the 8px of travel takes `motion.base` so
  it reads as one thing replacing another rather than a flicker. The idle label
  leaves upward and the confirmation rises from below, which is what makes it one
  movement rather than two.

  This was briefly a `Swap` component. It is not exported: one call site is not a
  component, and the general form of the same idea now ships as
  `SwapTransition`, which swaps _content_ rather than holding a width.

### Patch Changes

- ec852da: A call site that presses too no longer erases the Button's own press.

  `_hover` and `_active` arrived through the prop spread, and a spread replaces
  the whole object — so a button that added one line (FactChat's quiz footer adds
  a 2px press ledge) silently lost the variant's pressed colour _and_ the press
  `scale` along with it, and stopped reading as pressed at all. Both are now
  merged the way `lift` already merged them: the call site's own keys still win,
  they just no longer erase the ones they did not mention.

  `transform` also rejoins the Button's transition. Nothing in the component sets
  it — the press deliberately uses `scale` so it cannot clobber a call site — but
  call sites do set it, and naming the transition properties took away the cover
  the old `transitionProperty: all` gave them. Their transforms were snapping.

- 0bceb74: Modal enters from below and leaves in half the time.

  Chakra's default `motionPreset: "scale"` already had the ratio right — 200ms in,
  100ms out — but it scales from a flat `0.95` with no vertical travel and no
  named curve, so the dialog appeared in place rather than arriving.

  Content now enters over `motion.base` on `emphasized`, from `scale(0.94)` and
  10px below, and leaves over `fast` by shrinking to `0.97` **without** the
  travel: an exit only has to get out of the way, and moving away draws the eye to
  something that is leaving. The backdrop was retimed to match — it exited over
  200ms while the content now leaves in 150, so the scrim outlasted the dialog it
  was dimming for. This had to be set in `Modal` itself as well as `ModalOverlay`,
  because `Modal` renders `Dialog.Backdrop` directly and never uses the exported
  overlay component.

  Under `prefers-reduced-motion` this keeps a plain fade rather than dropping to
  `0ms` like the transition presets do. A modal that appears with no transition at
  all reads as a page swap; what has to go is the movement, not the fact that
  something changed.

- c363e5e: `Radio` springs its dot in instead of flashing it.

  The checkbox half of this shipped already; the radio half did not, because the
  obvious approach does not apply to it. Chakra's radio mark is not a stroked
  path — it is a `.dot` element the recipe rests at `scale: 0.4` — so there is no
  line to draw on. It is also only mounted once the item is checked, which rules
  out a transition: nothing precedes it to interpolate from.

  So the dot grows from nothing, as a keyframe, on `overshoot` — the one curve
  that stays legible across 8px, because it reverses direction. The ring fills
  first and the dot follows 60ms later, the same two beats the checkbox has:
  pressed, then confirmed. Measured frame by frame, it peaks at `0.439` around
  240ms and settles at exactly `0.4`, which is where the recipe rests it — landing
  anywhere else would make the dot jump the moment the animation hands back.

  Unlike the checkmark, the reduced-motion branch only switches the animation off:
  the resting scale is already declared, so nothing needs undoing. The checkmark's
  dash pattern is only correct _while_ its animation runs, which is why that one
  has to clean up after itself.

  The ring's own fill now eases too — it had no transition at all.

## 4.0.0-alpha.26

### Patch Changes

- f5a6bb8: Export the pieces `4.0.0-alpha.25` documented but did not ship.

  alpha.25 made 19 components polymorphic and told consumers they could carry `as` through their own wrappers. They could not: three things never reached the package root.
  - **`polymorphic` and `PolymorphicComponent`** — `src/index.ts` re-exported the module with `export type`, which cannot carry a value, so the helper function was unreachable. A consumer got `has no exported member named 'polymorphic'`.
  - **Every `*OwnProps`** — declared in each `*.types.ts` but absent from the component barrels, so `CardOwnProps`, `ButtonOwnProps`, `ChipOwnProps` and the rest were unreachable too. `Button`, `IconButton` and `SeeMoreButton` route through `index.tsx` barrels that still listed only the old prop type.
  - **The typography prop types** — the root exported `Text`, `Subtitle`, `H1`–`H5` and friends but none of their prop types, so a wrapper over `H3` or `Text` could not be typed at all.

  All three were found the same way: by writing a real consumer wrapper against alpha.25. FactChat's `ClickableCard` needs `CardOwnProps` and `polymorphic` to carry `as="button"` through, and failed to compile on all four counts.

  Also corrects the guidance in `polymorphic.ts`. It previously steered consumer wrappers toward `as unknown as PolymorphicComponent<…>`, which was reached backwards from a test failure — FactChat's review conventions ban type escape hatches outright. The failure was one line: the suites mocking this package route through a single shared mock, which needs `polymorphic: <T,>(Impl: T) => Impl`. Since this function is a type-level identity, that is not a stub — it is the implementation. Both options stay documented, with the tradeoff stated instead of a recommendation dressed up as one.

  No runtime or type behaviour changes for anything that already compiled; this only widens what the entry point re-exports.

## 4.0.0-alpha.25

### Minor Changes

- ed54d79: Make `as` carry the rendered element's props — a reusable mechanism, applied to 19 components.

  `as` has always swapped what renders; it did not swap what type-checks. Chakra v3's prop types are bound to one element (`ButtonProps extends HTMLChakraProps<"button">`) and v2's polymorphic `ComponentWithAs` is gone, so `<Button as="a" href="/docs">` rendered an anchor while TypeScript still saw a `<button>` — and `href` was an error. Consumers reached for `@ts-expect-error`: FactChat carries 60 of them, 45 of which this retires across 33 files.

  `asChild` remains the right tool when you own the markup, because the child types itself. It is the wrong tool for the "link-shaped button" case, where the consumer wants the component plus one extra prop, not a restructured call site with a nested child.

  Applied to the components where swapping the element is a normal, safe thing to do: `Button`, `IconButton`, `MenuItem`, `Card`, `Badge`, `Chip`, `Tag`, `Container`, `SeeMoreButton`, `Link`, and the whole typography scale (`Text`, `Subtitle`, `Subtext`, `Caption`, `Overline`, `H1`–`H5`).

  ```tsx
  <Button as="a" href="/docs" target="_blank" rel="noreferrer">문서</Button>
  <MenuItem value="admin" as={NextLink} href="/admin">관리자</MenuItem>
  <Card clickable as="button" type="button">눌러서 자세히 보기</Card>
  <H3 as="h2">h3 크기, 문서 구조상 h2</H3>
  <Text as="label" htmlFor="email">이메일</Text>
  <Container as="main" id="content">…</Container>
  ```

  Deliberately **not** applied to components whose element is their semantics — form widgets (`Checkbox`, `Radio`, `Switch`, `Slider`, `Select`, `Input`, `Textarea`, `PinInput`) and structural parts (`Table`/`Th`/`Td`/`Tr`, `Tree*`, `Tabs`, `Accordion`, `Modal`, `Popover`). Typing `as` there would make it easier to reach for, and reaching for it breaks the role, the keyboard behaviour, or the table/tree semantics that KWCAG grades. Two more are skipped for mechanical reasons: `Avatar` attaches sub-components with `Object.assign`, which the helper's return type would drop, and `Breadcrumb`'s root _is_ the `<nav>` landmark (the `as` a breadcrumb wants belongs on the link item, which consumers pass in).

  Several of these are accessibility fixes as much as typing ones, and that is the main reason to go past the components with suppressions against them. A card whose whole surface is one target should _be_ a `<button>` rather than a `<div>` with an `onClick` — that is what puts it in the tab order and makes Enter/Space work. A menu item that navigates should be a real link. The typography scale is a _type_ scale, not a document outline, so `as` is how a call site keeps the size while fixing the heading level that KWCAG 제목 제공 actually grades. And `<Text as="label" htmlFor="email">` did not compile at all before — `as="label"` was accepted, but `htmlFor` was not, so the label could not be pointed at a control.

  **The mechanism, not just the five components.** `PolymorphicProps`, `PolymorphicRef` and `polymorphic()` are exported. Applying them to another component is one line, and a consumer can carry `as` through its own wrapper the same way:

  ```ts
  const CardImpl = forwardRef<HTMLDivElement, CardOwnProps>(…);
  CardImpl.displayName = 'Card';
  export const Card = polymorphic<CardOwnProps, 'div'>(CardImpl);
  ```

  `forwardRef` erases generics — its signature is fixed at the type it was instantiated with — so re-declaring the call signature is the standard way around that, and `polymorphic()` is that cast in one place instead of a dozen lines per component. `displayName` deliberately stays on the implementation, where `react/display-name` can still see it.

  Type-level only: runtime components, behaviour, `displayName` and rendered markup are untouched. Every `as` keeps its previous default (`'button'`, `'div'`, `'span'`), so the bare prop types mean exactly what they meant before and every existing call site keeps its type. Own props are also split out (`ButtonOwnProps`, `MenuItemOwnProps`, `CardOwnProps`, …) for wrappers that need them.

  Where an element's props collide with the component's, the component wins — `color` stays a Chakra style prop rather than `<a>`'s deprecated presentational attribute — so a component's contract is never silently widened by the element it happens to render.

  One call-site shape stops compiling, by design: spreading a runtime-conditional `as` (`...(cond ? { as: Link, href } : {})`) asks TypeScript to infer one element type for two different elements. Render the two branches explicitly instead.

## 4.0.0-alpha.24

### Patch Changes

- ca533a3: Fix the selected horizontal `Tab` label failing AA contrast in dark mode.

  `horizontalSelectedStyles` painted the selected label `primary.main`, which
  resolves to `blue.300` (#4A79DC) in dark. That is 4.59:1 on the page background
  (#0E1014) and only **4.19:1** on a raised surface (#181A20) — under the 4.5:1
  that KWCAG 5.3.3 (텍스트 콘텐츠의 명도 대비) and WCAG AA ask of text.

  The gap between those two numbers is why this went unnoticed for so long: the
  selected tab cleared the bar on every full-page layout and failed it only when
  a tab list rendered inside a modal or a popover. A consuming app's audit had
  been green across 89 surfaces and turned red the first time a modal containing
  tabs was added to the scan.

  The label now uses the `.dark` end of the ramp in dark mode
  (`{ base: 'primary.main', _dark: 'primary.dark' }` — `blue.200`, 6.68:1 on the
  surface and 7.31:1 on the page), the same shape as the `Link` fix in
  `4.0.0-alpha.22`. Light mode is untouched: `primary.main` is 6.62:1 on white.

  The 2px underline deliberately keeps `primary.main`. It is a graphic, judged at
  3:1, which 4.19:1 clears — moving it would be a visual change the standard does
  not ask for.

  `primary.main` itself is NOT re-pegged, and should not be: it is also a solid
  fill under white labels (`Checkbox`, `Switch`, `Banner`), where white on
  `blue.200` measures 2.60:1. This is the same reasoning that already produced
  `secondary.main`'s dark step, which moved violet off `.300` at 4.29:1 for
  exactly this reason. Blue never got the same treatment.

  The steps are exported as `TAB_RAMP` so the contrast regression in
  `a11y.kwcag.test.tsx` measures the tokens the component actually renders rather
  than restating the arithmetic.

  Also exports `LINK_RAMP` from `src/index.ts`. It was added to the Typography
  barrel in `4.0.0-alpha.22` but never to the main one, which has left
  `yarn lint` (`check-component-exports`) failing on `dev` since.

## 4.0.0-alpha.23

### Minor Changes

- 9a248cf: Expose the dark-mode neutrals as an overridable `colors.grayDark` primitive scale.

  The desaturated dark neutrals were inlined as hex literals inside the semantic tokens (the internal `desaturatedGray` table, plus the three a11y-lifted text steps on `slate.600`/`slate.700`/`fg.subtle`). Because they were literals rather than token references, a consumer merging its own config into `LogicianProvider` could retint light mode through `gray.*` but had no way to reach dark mode — dark surfaces stayed cool slate under any brand palette.

  Those values now live in `colors.grayDark` (steps `0`–`1500`, plus `fg600`/`fg700`/`fgSubtle`), and every dark-mode neutral in the semantic layer — `slate.*` and the `_dark` arm of `bg.*`/`fg.*`/`border.*` — references `{colors.grayDark.N}`. A consumer can now override the dark neutral ramp exactly the way it overrides `blue.*` for the primary ramp.

  Default rendering is unchanged: all 154 resolved semantic color values are byte-identical before and after.

### Patch Changes

- 8817a6d: Fix `Link`'s hover contrast in dark mode (KWCAG 5.3.3 · WCAG 1.4.3).

  The hover was `{ base: 'primary.dark', _dark: 'primary.main' }` — "one step
  darker", which is correct against a white page and backwards against a dark one,
  where darker means _toward_ the background. Hovering a link in dark mode dropped
  it from 6.68:1 to **4.19:1**, under the same 4.5:1 the resting colour clears.
  The error variant did the same thing (`danger.main`, 4.26:1).

  Now `primary.darker` / `danger.darker` — the step past `.dark` at both ends of
  the ramp, so one token is right in both modes with no special-casing. Light is
  unchanged at 11.98:1 and 10.83:1; dark becomes 10.68:1 and 10.34:1.

  No scanner would have caught this: axe measures the resting state only, and the
  contrast bar applies to text in every state a user can put it in. The ramp is
  now exported as `LINK_RAMP` so the regression test asserts the tokens the
  component actually uses, not just that some correct-looking hex passes.

## 4.0.0-alpha.22

### Minor Changes

- 590944b: Fix the accessibility defects a KWCAG 2.1 audit found in `Subtitle`, `SelectField`, `ComboboxField`, `Slider`, `Radio`, `FileInput`, `ErrorFallback` and the workflow `NodePalette`.

  Every one of these was invisible in review — the screen looked right, and only the accessibility tree or the serialized markup said otherwise. Each is now held by a test in `src/components/a11y.kwcag.test.tsx`, named by the 검사항목 an evaluator works from.

  **`Subtitle` renders a paragraph, not `<h6>`** (KWCAG 5.2.4.2 제목 제공). It was `Text as="h6"`, so every call site put a level-6 heading into the document outline: a sentence of helper copy announced as a heading, and a jump from whatever level preceded it (axe `heading-order`). A component chosen for its type scale should not decide the outline. Call sites that genuinely are the next heading say so themselves — `<Subtitle as="h2">` — which is where that is known. This also fixes `Pagination`'s page counter and `ErrorFallback`'s subtitle, both of which were `<h6>` by inheritance.

  **`SelectField` and `ComboboxField` take an `ariaLabel`** (KWCAG 5.3.4.1 레이블 제공). The trigger's `aria-labelledby` is emitted whether or not the label part is rendered, so a field composed without a visible `label` was not merely unlabelled — the reference dangled and the control resolved to **no accessible name at all**, announcing as a bare "button" however much text it showed (axe `button-name`). Both now render the label part whenever they have anything to put in it: visibly when there is a `label`, visually hidden when the name lives elsewhere on screen (`ariaLabel`, falling back to `placeholder`). A field composed with none of the three is still nameless — the type does not yet forbid it, so that case is a call-site review item rather than something this fixes. Rendered as a hidden label rather than an `aria-label` attribute so the name is in the server-rendered markup — an attribute applied after hydration leaves a window in which the control is nameless. `Pagination`'s rows-per-page select now passes its own name.

  **`Slider` takes an `ariaLabel`** (KWCAG 5.3.4.1). Same shape of bug one layer down: Zag points each thumb's `aria-labelledby` at a label part, so a slider composed without one has unnamed thumbs (axe `aria-input-field-name`). Media controls — a seek bar beside a time display, a volume slider beside a mute button — are exactly the compositions that carry their label as an adjacent control.

  **`Radio.Control` no longer emits a duplicate id** (KWCAG 5.4.1.1 마크업 오류 방지). Chakra derives the indicator's id from the same `ids.itemControl` as the control it sits inside, so every radio on a page shipped two elements with one id. Duplicate ids are still a live 검사항목 for Korean evaluators even though WCAG 2.2 dropped SC 4.1.1 — and `getElementById` returning whichever came first is its own bug. The indicator is the dot inside the control; nothing references it, so it takes a `useId()` value that stays stable across server and client render.

  **`FileInput` drops two roles that were wrong** (KWCAG 5.4.2.1 웹 애플리케이션 접근성 준수). `role="button"` on the wrapper put the real `<input>` inside another interactive element (axe `nested-interactive`), and `role="group"` on a `<label>` is not an allowed pairing (`aria-allowed-role`). The label now carries `className="group"`, which is what Chakra's `_groupHover` actually compiles against (`.group:hover &`) — so the reveal-on-hover overlay, which had never fired, now works.

  **`ErrorFallback` renders a landmark and an ordered outline** (KWCAG 5.2.4.1 반복 영역 건너뛰기 / 5.2.4.2). This card replaces whatever failed — often the whole page, taking the host's `<main>` with it — and left a screen-reader user with nothing to navigate by. It is now a `<section>` labelled by its own error title: a region landmark wherever it renders, which `<main>` would not be, since a segment-level boundary leaves the host's `<main>` in place and two of those is its own failure. The support-details block moves from `<h4>` to level 2, under the card's `<h1>`.

  **The workflow `NodePalette` is a labelled region** rather than a level-6 heading. Its title is a `Subtitle`, so the tag fix above removed the `<h6>`; the panel now says what it is the way a panel should — `role="region"` named by that title.

  **Markdown's `h6` keeps its tag.** `Subtitle`'s default moved to a paragraph, and the markdown component map routes `h6` through `Subtitle` — so inheriting that default would have demoted every author-written `###### 제목` out of the document outline, the same 5.2.4.2 defect pointed the other way. The map now says `as="h6"` explicitly. Downstream maps that route `h6` through `Subtitle` need the same, and FactChat's does.

  **`Link`'s default colour is theme-aware, and it no longer discards a colour the call site gave it** (KWCAG 5.1.3.3 텍스트 콘텐츠의 명도 대비). `.main` is tuned against a white page: on the dark canvas (#181A20) `primary.main` measures 4.19:1 and `danger.main` 4.26:1, both under the 4.5:1 body text needs — and since this is the DEFAULT, every link in a consuming app inherited it. The `.dark` end of each ramp is the far side from the PAGE rather than a fixed lightness, so in dark mode it resolves lighter: 6.68:1 and 6.38:1.

  The second half is what made the first unfixable downstream. `linkColor` was `(typeof color === 'string' ? color : undefined) || defaultColor`, so a call site passing a per-theme `{ base, _dark }` — the documented Chakra way to fix exactly this — got the default back, with no error in the types or at runtime. A prop the type accepts and the component throws away is worse than one it rejects: the fix looks applied, the rendered class is unchanged, and only measuring the pixels says otherwise. It is `color ?? defaultColor` now.

  **Not fixed here, and still worked around downstream:** the icon set's `<defs>` ids are named after the source file (`chat.svg` → `chat_svg__a`), so the same icon twice on a page is a duplicate id. That is an SVGR build-time constant, and making it per-instance means generating the ids at runtime — a change to the icon pipeline rather than to a component, and worth doing deliberately.

## 4.0.0-alpha.21

### Patch Changes

- aa1b088: Stop a `Table` from re-rendering every cell on each render of its owner.

  `TableContext.Provider` took an object literal as its value, so every render of
  `TableProvider` produced a new context value. `Th`, `Td` and `Tr` all call
  `useTableContext()`, so that re-rendered every cell in the table even when
  neither the scroll state nor a sticky column width had changed. `React.memo` on
  a row does not prevent it — React propagates a context change into subtrees it
  has already bailed out of.

  In a virtualised table this dominates scrolling. Measured on a consumer's
  12,000-row admin table (production build), one scroll step that mounted a single
  new row re-rendered `Td` **794 times**; it now re-renders 11.

  Also in this release: a sticky column's width is measured once by its header
  cell rather than once per body cell (68 → 6.7 `getBoundingClientRect` calls per
  scroll step, 28 → 0 new `ResizeObserver`s).

  No API change.

## 4.0.0-alpha.20

### Patch Changes

- f32bf54: fix(FileList): center the "see more" load-more button

  The load-more button used `css={{ all: 'unset', display: 'flex' }}`, and
  `all: unset` wiped the `w="100%"` prop while nothing set `justify-content`, so
  the button shrank to its content and stuck to the left edge of the list instead
  of reading as a centered full-width footer action. Restore `width: 100%` and add
  `justifyContent: center` inside the css block.

## 4.0.0-alpha.19

### Patch Changes

- b034ebd: Fix `Table` sticky columns detaching after a layout change.

  The cumulative `left`/`right` offsets for sticky columns were measured once in a
  mount-only effect and stored in a ref, so they were never recomputed when the
  column widths changed afterwards — a web-font swap that reflows the text, a
  window/sidebar resize, or the columns shrinking as the table went from fitting
  its container to overflowing it. The stale offsets left the pinned columns in
  the wrong place: an empty gap opened between them and neighbouring columns
  collapsed or bled through.

  Sticky column widths now live in state and each cell is tracked with a
  `ResizeObserver`, so the offsets follow the real column widths through any later
  layout change. Writes are rounded to whole pixels and skipped when unchanged to
  avoid render loops. The `isSticky` / `stickyDirection` / `stickyIndex` API is
  unchanged.

## 4.0.0-alpha.18

### Patch Changes

- 967d97b: Darken headings to the intended `fg.emphasized` token.

  `H1`–`H5` now render in `fg.emphasized` (gray.1300 `#1E2433`, the gray scale's
  documented "headings" step) instead of the lighter body-text weight they had
  drifted to. `H3` was explicitly pinned to `fg.default` (gray.1000 `#414A63` —
  "body text"), and `H1`/`H2`/`H4`/`H5` set no color at all, so they inherited the
  ambient text color; both read too light for headings once `fg.default` was
  re-pegged from gray.1300 → gray.1000 for body copy. Pinning `fg.emphasized`
  makes all five consistent and matches that token's stated purpose ("Strongest
  text — headings, titles"). Callers can still override via the `color` prop.

- a17a6d0: Fix neutral semantic tokens that were shadowed by Chakra's defaults in light mode.

  `border.subtle`, `fg.muted`, and `fg.subtle` were declared with `base` values,
  but Chakra's own default theme already defines these tokens with a `_light`
  condition (`border.subtle: { _light: gray.50 }`, `fg.muted: { _light: gray.600 }`,
  `fg.subtle: { _light: gray.400 }`). A `_light` condition outranks `base` in light
  mode, so after the theme merge Chakra's values won and ours never rendered:
  - `border.subtle` → gray.50 (near-white) instead of our gray.200 — low-emphasis
    dividers and artifact frames were effectively invisible on a light canvas.
  - `fg.muted` → gray.600 instead of our gray.900 — secondary text shipped lighter
    than intended.
  - `fg.subtle` → gray.400 instead of our gray.700 — tertiary / placeholder / icon
    text shipped much lighter than intended.

  (The source comments for `fg.muted`/`fg.subtle` said "Light value … is unchanged",
  which was true of the _intent_ but not of what actually rendered.) Dark mode was
  always correct because those tokens set `_dark` explicitly, which does override
  Chakra's `_dark`.

  Pin `_light` (instead of `base`) on each so our values win deterministically —
  the same pattern the `bg`/`fg`/`border` `DEFAULT` tokens already use, and the
  same fix consumers had been applying downstream. `bg.subtle`/`bg.muted`/`bg.panel`
  are also moved to `_light` for consistency; their values already matched
  Chakra's, so those three are a no-op (defensive, so they don't silently break if
  the value ever changes).

  These six are the entire collision set: the only neutral tokens whose names
  match a Chakra default that carries a `_light`. Every other `base` token in the
  file is safe — the brand ramps (`primary`/`secondary`/`danger`/`success`/
  `warning.*`) and the numeric `gray.0–1500` scale have no Chakra default, and the
  fresh-named neutrals (`bg.canvas`/`surface`/`raised`/`sunken`/`track`/`inverse`,
  `fg.emphasized`/`default`, `border.default`/`strong`, …) were named to sidestep
  this exact shadowing (see the `bg.raised` comment). None of those are touched.

## 4.0.0-alpha.17

### Minor Changes

- bef5a54: `InlineCode` renders one step below body text.

  Changes `InlineCode`'s `textStyle` from `p` to `subtext` (`1em` → `0.875em` on desktop, em-relative). The chip (padding + border ring) plus the monospace face's larger x-height made a body-size chip read visibly bigger than the prose around it; stepping it down brings its footprint back in line with running text.

  `subtext` is the same tier as `p` — identical `fontFamily`, `fontWeight`, and `line-height` — only one size smaller, so this changes size only. A caller's explicit `fontFamily="mono"` still wins (InlineCode has no monospace default), exactly as before. `subtext` lands the chip at ~87.5% of body on desktop, in line with GitHub (85%), Bootstrap and Tailwind Typography (0.875em).

  The corner radius also tightens from `sm` (6px) to `xs` (4px): on the smaller chip a 6px radius reads a little bubbly, and the tighter corner is crisper inline.

  Note: the size is em-relative, so inline code inside a heading renders proportionally smaller than the heading text. If you want it to match the heading instead, reset it per context at your prose layer (e.g. `:is(h1,h2,h3,h4,h5,h6) code { font-size: inherit }`).

## 4.0.0-alpha.16

### Minor Changes

- 8e051c2: Add `Caption` to the Typography scale.

  A new semantic tier below `Subtext` for the smallest text in the body scale — de-emphasised metadata such as timestamps, counts, statuses, and helper microcopy. The scale is now `Text` (p, 14–16px) → `Subtext` (12.88–14px) → `Caption` (11–12px).

  Backed by a new `textStyle="caption"` token (`0.688em`→`0.75em`, weight 500, `1.4` leading for compact single-line metadata). `Subtext`'s description is updated from "Small caption text" to "Supporting / secondary text" so a single token owns the "caption" name and the hierarchy stays unambiguous.

  Authored to match the rest of the scale (`H1`–`H5`, `Text`, `Subtitle`, `Subtext`, `Overline`): renders a Chakra `Text` with `textStyle="caption"`, disables the textStyle when an explicit `fontSize` is passed, and exposes the full Chakra style-prop surface. Defaults to `color="fg.muted"` since captions are secondary by nature; a brand/status variant is a single override (e.g. `color="danger.main"`).

## 4.0.0-alpha.15

### Patch Changes

- 12ff48d: Soften the `soft` variant hairline from `.light` to `.lighter` on `Button` and `Tag`.

  Both components drew their `soft` same-hue hairline one step too assertive. The
  five tinted palettes (`primary`/`secondary`/`danger`/`success`/`warning`) now
  use their `.lighter` token instead of `.light` for that border — on `Button`
  (resting and hover) and on `Tag` — dropping the edge to the palest visible step
  above the `.extralight` fill. This matches the treatment `Toast` and `Banner`
  already use for the same fill-plus-hairline pairing, so all four now read
  consistently: a quiet tinted fill with a whisper of a frame, still a clear step
  below `outline`'s `.main` border. On `Button`, `.lighter` is also the
  hover/active fill, so the border melts into the fill on interaction.

  In light mode this is the intended softening (blue's hairline goes `#7DA0E8` →
  `#B9CBF3` on the `#E8EEFB` fill). In dark mode `.lighter` sits one step off the
  fill, so the hairline becomes very faint — an accepted trade for a consistent,
  quieter resting treatment across both modes.

  `neutral` is unchanged on both: it has no `.lighter` step and keeps
  `border.default`, whose only paler neighbor (`border.subtle`) equals the fill in
  dark mode and would erase the edge entirely. Other variants are unchanged.

## 4.0.0-alpha.14

### Minor Changes

- b79705a: Add an `elevated` variant to `Card`.

  The base `Card` is intentionally flat (`boxShadow: 'none'`, `border.default`).
  `elevated` promotes the soft "raised object" resting treatment — `boxShadow:
'sm'` plus the lighter `border.subtle` — into the design system, so standalone
  content cards can share one baseline instead of re-deriving it inline. The
  gentle shadow does the separating, which is why the border can soften; pair it
  with `clickable` (or a consumer hover) to add a lift on interaction.

- 681ff06: Ship the shared form-primitive family: `FieldRow`, `FieldLabel`, `FieldError`, `FieldHelp`, `FormSection`, `FormSectionHeader`, `FormScrollArea`, `FormFooter` and `FormModalFooter`.

  These were hoisted out of FactChat's `@/components/form` so every product composes fields from one design-system family instead of hand-rolling label / error / section / footer chrome.

  **Highlights**
  - `FieldRow` — the composition keystone: wraps a control in `FormControl` and owns all label↔control / `aria-invalid` / `aria-describedby` wiring. Form-library agnostic (`error` is a plain prop, so it works with RHF and `useState` forms).
  - `FormSection` — a titled group of fields; flat by default, `collapsible` delegates to `CollapsibleSection`.
  - `FormFooter` / `FormScrollArea` — the sticky-footer + scroll-column shell for sidebar/left-panel forms.
  - `FormModalFooter` — the action footer for form-in-a-modal surfaces (optional far-left delete + Cancel + primary submit with its own loading/disabled state). It is **copy-agnostic**: it owns no strings, so `cancelLabel` is **required** and `deleteLabel` is rendered verbatim — the consuming app supplies its own (translated) labels.

  Each primitive ships with a Storybook story and a test.

- b79705a: Give the `soft` button variant a visible hairline border.

  Previously `soft` set `borderColor: 'transparent'`, so a soft button read as an
  untethered tinted fill with no edge against a white surface — the `1px` border
  box was already reserved on every variant, only its color was hidden. Each
  color palette now colors that border: the tinted palettes
  (`primary`/`secondary`/`danger`/`success`/`warning`) use their own `.light`
  token for a same-hue hairline that stays a clear step below `outline`'s `.main`
  border, and `neutral` uses `border.default` so the edge survives dark mode
  (where `border.subtle` would collapse into the fill). No layout shift — the
  border width was already there. `solid`, `outline`, and `ghost` are unchanged.

## 4.0.0-alpha.13

### Minor Changes

- 5661854: Family-agnostic, Tabler-first icon registry.

  Icons now have canonical, shape-based names with an `Icon` suffix (e.g. `BugIcon`, `CloseIcon`, `SettingsIcon`) that are decoupled from the underlying react-icons family. This lets us swap the icon family behind a name in the future without touching a single usage site.

  **What changed**
  - Added a canonical `*Icon` registry backed by Tabler (`react-icons/tb`) wherever a suitable Tabler glyph exists, falling back to the previous family only where Tabler has no equivalent.
  - Every previous export name (`FaBug`, `IoClose`, `MdSettings`, …) is preserved as a backward-compatible alias, so existing consumers keep working with no code changes.
  - Added an ESLint `no-restricted-imports` guardrail banning direct `react-icons/*` imports outside the icon registry, so all icon usage flows through the canonical names.

  **Migration (optional)**

  New code should prefer the canonical `*Icon` names. Legacy family-prefixed names continue to resolve to the same glyphs via the alias shim.

## 4.0.0-alpha.12

### Patch Changes

- bf1d1b4: Fix the empty gap beneath `Banner` text at the `sm` and `lg` sizes.

  The banner icon was hardcoded to `boxSize="md"` (24px) regardless of the
  `size` prop, so the per-size icon sizes declared in `sizeStyles` (`sm → 20px`,
  `lg → 32px`) were dead config. On a `sm` banner the 24px icon was taller than
  a single line of `subtext` (14px × 1.4 ≈ 19.6px). Because the icon/text row
  uses `align="stretch"`, the oversized icon set the row height and the shorter,
  top-aligned text left ~4px of empty space below it — the visible "gap." It
  never showed in Storybook because the string stories all render at the default
  `md` size, where the icon and text heights happen to match exactly.

  Drive the icon from `sizeStyles[size].icon.boxSize` so the icon matches the
  text line-height at each size. This resolves the gap for every `size="sm"`
  Banner (the API Gateway "models_gateway_notice" banner and ~20 other admin /
  dashboard call sites) and correctly enlarges the icon at `size="lg"`; `md` is
  unchanged.

## 4.0.0-alpha.11

### Minor Changes

- bbce3c3: Add `2xs` (14px) to the `Icon` `boxSize` scale.

  Extends the t-shirt size mapping in `createIcon` below `xs` (16px) with a new `2xs` token that resolves to `3.5` (14px). This gives a design-token home to the many small-glyph cases — badge icons, toolbar icon-buttons, dropdown chevrons, mini play/pause controls — that previously fell through the mapping as raw numeric/px values (`boxSize={3.5}`, `boxSize="14px"`). The full scale is now `2xs, xs, sm, md, lg, xl` (14px → 40px).

## 4.0.0-alpha.10

### Minor Changes

- 69ef51c: Heavier display headings and darker, bolder Tag text.

  Heading weights now taper with size: `H1`/`H2` step up to `extrabold` and
  `H3` to `bold` (via the `h1`/`h2`/`h3` `textStyle` tokens), while `H4`/`H5`
  stay lighter — extrabold reads well only at large sizes with tight tracking,
  so the smaller headings are intentionally left as-is.

  Tag text is darker and a touch bolder across the board:
  - `soft` text moves one step darker (`*.dark` → `*.darker`; neutral
    `fg.muted` → `fg.default`).
  - `outline` text moves one step darker (`*.main` → `*.dark`; neutral
    `fg.subtle` → `fg.muted`). This also lifts the `warning` outline off the
    palette's AA-risk step (gold.500 3.0:1 → gold.700 5.8:1).
  - All variants gain `fontWeight="semibold"`.
  - The `warning` `solid` fill deepens to `gold.700` with white text (was
    `gold.500` with near-black text) so it clears AA (5.86:1) and matches the
    other solid chips.

  `Link` now inherits the surrounding font weight instead of pinning
  `semibold`, so an inline link reads at its text's weight — `extrabold`
  inside an `H1`, body weight inside a paragraph — with color + underline
  carrying the affordance. Standalone links in body copy therefore render one
  step lighter than before (medium instead of semibold); pass an explicit
  `fontWeight` to opt out.

  Consumers using `H1`–`H3`, `Tag`, or `Link` will see these changes
  automatically.

## 4.0.0-alpha.9

### Patch Changes

- 675ff8e: Replace the react-spinners loaders with the Chakra-based `<Spinner>`.

  `PageLoader` (`BounceLoader`) and `SectionLoader` (`DotLoader`) drew from
  `react-spinners`, which injects its `@keyframes` at runtime via
  `CSSStyleSheet.insertRule()`. Some browser CSSOM implementations (in-app
  webviews and older browsers) reject that rule with
  `Failed to execute 'insertRule' on 'CSSStyleSheet': Failed to parse the rule`,
  crashing the loader inside its `ErrorBoundary`.

  Both loaders now use the existing Chakra-based `<Spinner>` (CSS border
  animation, no runtime `insertRule`) and the `react-spinners` dependency is
  removed entirely. Public props are unchanged; only the spinner's visual style
  changes (bounce/dot → ring).

## 4.0.0-alpha.8

### Minor Changes

- c32a2f7: Set the global base font size to 14px.

  The type and spacing scales are em-relative, so the `html` font size in
  `theme/global.ts` drives the whole app-wide baseline. Flip it from 16px back to
  14px; surfaces that need a different base (e.g. a chat view at 16px) opt in
  locally via `<ScaledContext>`. Consumers relying on the previous 16px default
  will see text and em-based spacing render ~12.5% smaller.

## 4.0.0-alpha.7

### Minor Changes

- e670b90: `Tree.BranchIndentGuide`: fix the `elbow` guide's last-row shape and make the guide color customizable.

  **Fix — `└` on the last row of each group**

  Chakra's indent-guide slot paints one continuous full-height vertical rail per branch content, so with `elbow` the rail always ran past the last row's foot and every row rendered as `├`. In `elbow` mode the slot rail is now hidden and the guide lines are drawn per row instead: middle rows get a full-height vertical segment (`├`), the last row's segment stops at its centre where the foot meets it (`└`), and a non-last expanded branch draws a pass-through rail over its whole subtree so the parent column stays continuous. An expanded last branch correctly hangs below its elbow with no rail running past it.

  **New — `guideColor` prop**

  Colors the rail, elbow foot and vertical segments with any Chakra color token. The default moves from `border.subtle` (gray.200 — barely visible against the background) to the darker `border.default` (gray.300). Both are mode-flipping semantic tokens, so the guide automatically lightens in dark mode.

  ```tsx
  <Tree.Node
    indentGuide={<Tree.BranchIndentGuide elbow guideColor="border.strong" />}
    render={...}
  />
  ```

- e670b90: Add an `elbow` option to `Tree.BranchIndentGuide` for `├` / `└` guide-line trees.

  The default indent guide draws plain vertical rails (one per depth). `elbow` adds a horizontal foot to the innermost rail so every row connects to its parent column like a classic file-tree / sidebar:

  ```tsx
  <Tree.Node
    indentGuide={<Tree.BranchIndentGuide elbow />}
    render={renderNode}
  />
  ```

  - `elbow?: boolean` (default `false`) — opt-in, so existing trees are unchanged.
  - `footLength?: string | number` (default `'var(--tree-indentation)'`) — tunes the length of the horizontal cross-stroke; the default reaches exactly from the rail to the row content.

  Chakra renders one indent guide per branch (its first child, a single `height: 100%` rail), followed by that branch's rows as siblings — so the foot is drawn as a `::before` cross-stroke on the guide's sibling rows (`[data-part="item"]` and `[data-part="branch"] > [data-part="branch-control"]`), scoped to the elbow guide's own class. No extra DOM, no change to depth math; the foot is pinned to each row's vertical centre (`inset-block-start: 50%`) and starts at the parent rail column (`calc(var(--tree-offset) - var(--tree-indentation))`), so it stays aligned across all `size` variants. The foot uses `border.subtle` to match the rail colour. This replaces the need for the `∟`-glyph workaround shown in the `LeafIndicatorComparison` story.

## 4.0.0-alpha.6

### Major Changes

- fb431eb: Remove the `MDXEditor` component and drop the `@mdxeditor/editor` dependency.

  The markdown editor is moving to a Lexical-based implementation that now lives in the consuming product repo, so the design system no longer ships an editor. This removes the `MDXEditor` export (along with its types and styles) from the package root.

  **Migration:** Consumers using `MDXEditor` from `@mindlogic-ai/logician-ui` should import their editor from the product repo's Lexical implementation instead.

  **Bundle/install impact:** `@mdxeditor/editor` (~590 KB unpacked, built on Lexical) and its dependency tree are gone — the lockfile drops 182 transitive packages (1480 → 1298). The component was externalized in the rollup build, so `dist/` size is unchanged, but the package's install footprint for consumers shrinks substantially.

## 3.2.0-alpha.5

### Patch Changes

- a7140b7: Keep low-contrast component fills legible on `bg.sunken` pages.

  In light mode the page wash `bg.sunken` resolves to `gray.50` — identical to
  `bg.subtle` and only ~1.03:1 against `bg.muted` (`gray.100`). Components that
  paint a resting surface with those tokens lost their bounds on a sunken
  list/overview page and read as floating content.

  The fix follows the element's own contrast story:
  - **Structured controls get an outline.** They already carry their own affordance
    (a raised, shadowed thumb and bold selected text), so they only need their
    outer bounds drawn — and darkening their track would break the light-track /
    raised-thumb relationship.
    - `SegmentedControl` — `border.default` ring in light (mirrors the existing
      dark-mode ring; `border.strong` read as a heavy box for a control that
      normally has no outline).
    - `InlineCode` — `border.default` ring (a chip is too small for a fill to
      register).
  - **Meter surfaces get a darker fill.** Their unfilled track _is_ the information
    and a thin rail can't be read from an edge alone, so the fill must contrast.
    Introduces a new semantic token **`bg.track`** (`gray.300` light /
    `desaturatedGray[1200]` dark) for recessed control tracks that must read on any
    page wash.
    - `Switch` off-state track, `Slider` empty rail, `SegmentedProgressBar`
      remainder — `bg.muted` → `bg.track`.
    - `Spinner` — track color `bg.muted` → `bg.track` (no box to outline).

  Adds a `Theme/Surfaces` Storybook story and a `SegmentedControl/OnPageBackgrounds`
  story that render these components on all three page backgrounds for ongoing
  cross-surface contrast validation.

## 3.2.0-alpha.4

### Minor Changes

- 59335ac: Export the `colors` palette and `semanticTokens` map as runtime values from the package root.

  Previously only the `SemanticColorToken` type was re-exported, so consumers had no way to read the actual color values (raw scale or semantic roles) at runtime — they had to hardcode hex values or reach into theme internals.

  Now `import { colors, semanticTokens } from '@mindlogic-ai/logician-ui'` resolves to the same objects the theme is built from, letting downstream apps reference brand colors and semantic roles (e.g. `border.default`, `primary.main`) without duplicating them. The `SemanticColorToken` type export is unchanged.

## 3.2.0-alpha.3

### Patch Changes

- 5635d9b: Align form-control resting borders with the shared neutral border role.

  `Input`, `Textarea`, and the `Select`/`Combobox` trigger drew their resting
  border from the raw `{ base: 'gray.400', _dark: 'gray.1100' }` pair, while
  `Card`, the `Select` dropdown panel, and the neutral `Button` use the
  semantic `border.default` role (`gray.300` light). The mismatch meant an
  input sitting next to a card rendered a visibly different shade of gray out
  of the box.

  Route all three controls onto `border.default` so neutral borders share one
  source of truth across the form controls and the surfaces around them.
  Hover/focus/invalid/disabled states are unchanged. `Checkbox` keeps its
  `gray.500`/`gray.800` control border, which is intentionally darker to clear
  the 3:1 contrast requirement on the canvas.

## 3.2.0-alpha.2

### Minor Changes

- b888a42: Add `Overline` to the Typography scale.

  A small, uppercase, letter-spaced label used as a section "eyebrow" or category heading (e.g. an `EXECUTION MODE` eyebrow above a panel heading, or a `RECENT` group label). It shares the `Subtext` size but bakes in the overline styling via a new `textStyle="overline"` token (uppercase, `0.05em` tracking, medium weight).

  Authored to match the rest of the scale (`H1`–`H5`, `Text`, `Subtitle`, `Subtext`): renders a Chakra `Text` with `textStyle="overline"`, disables the textStyle when an explicit `fontSize` is passed, and exposes the full Chakra style-prop surface so brand/status variants are a single override (e.g. `color="primary.main"`, `fontWeight="extrabold"`).

## 3.2.0-alpha.1

### Minor Changes

- 7aaf7a7: Add `Tree` compound component wrapping Chakra UI v3's `TreeView` (Ark UI tree-view).

  Exposes the full part set so consumers can compose nested hierarchical UIs with built-in keyboard navigation (arrow keys, Home/End, type-ahead), `role="tree"`/`treeitem` semantics, and `aria-expanded`/`aria-selected` for free.

  **Parts**

  `Tree.Root`, `Tree.Tree`, `Tree.Branch`, `Tree.BranchControl`, `Tree.BranchTrigger`, `Tree.BranchIndicator`, `Tree.BranchText`, `Tree.BranchContent`, `Tree.BranchIndentGuide`, `Tree.Item`, `Tree.ItemText`, `Tree.ItemIndicator`, `Tree.NodeCheckbox`, `Tree.Label`.

  Also re-exports `createTreeCollection` and the relevant change-detail types (`TreeExpandedChangeDetails`, `TreeSelectionChangeDetails`, etc.) so consumers don't need to import from `@chakra-ui/react`.

  **Defaults**
  - `BranchControl` / `Item` rows: padded clickable rows with `bg.subtle` hover, `primary.lightest` selected state, semantic-token text so light/dark both work.
  - `BranchIndicator`: default chevron icon (`IoChevronForward`) that rotates 90° on open.
  - `BranchIndentGuide`: subtle vertical line for depth visualization (matches the VSCode/GitHub tree feel).
  - All interactive parts use the shared `focusRing` util.

  Single- and multiple-selection both supported via the upstream `selectionMode` prop. Controlled or uncontrolled via `(default)expandedValue` and `(default)selectedValue`.

## 3.2.0-alpha.0

### Minor Changes

- 31fa1eb: feat(workflow): add the generic Workflow editor framework

  Moves FactChat's Workflow editor into the design system as a fully reusable,
  host-configurable component so other apps can consume it. The core is
  domain-free: hosts register node kinds via `nodeTypes` (`defineNodeType`),
  pass an opaque `hostBridge` for app data, and inject a `translate` function so
  the editor localizes with the host's catalog (and resolves host-registered
  node `descriptionKey`s) — with bundled defaults when none is provided.

  Exposes `Workflow`, `WorkflowProvider`/`useWorkflow`/`useWorkflowTranslate`,
  the graph reducer + history, the node-type contract and canvas primitives
  (`NodeShell`, `IconTile`, `FloatingCard`, `FieldWrapper`, `CollapsibleSection`),
  and the supporting types. Adds `@xyflow/react` and `@dagrejs/dagre` as
  dependencies (kept external in the bundle) and registers the chrome icons the
  canvas uses (alert/grip/sticky-note/check/chevron/lock/arrows/etc.).

## 3.1.0

### Minor Changes

- 1350bbc: feat(theme): desaturated dark neutrals, `slate.*` ramp, `bg.sunken`, and `primary.fill*`

  Folds the generic dark-mode token work that factchat had been carrying as local
  `semanticTokens` overrides back into the design system, so consumers get them as
  defaults without re-declaring tokens.

  **Desaturated dark neutrals (visual change in dark mode).** The blue-tinted
  `gray` ramp reads correctly in light but turns muddy/over-chromatic as a dark
  surface. Every dark-mode neutral now resolves to a halved-saturation mirror of
  the `gray` step it referenced before (new `desaturatedGray` single-source map):
  the `_dark` of `bg.{canvas,surface,raised,subtle,muted,inverse,panel}`,
  `fg.{default,muted,inverse}`, and `border.{default,subtle,strong}`. **Light mode
  is byte-for-byte unchanged** (every `base`/`_light` still references
  `{colors.gray.*}` verbatim); only dark-mode rendering shifts, and only for
  neutrals — chromatic state tints (`bg.selected/invalid/highlighted`) are
  intentionally left alone.

  **Re-pegged `fg.*` text scale (light-mode change for all consumers).** Body text
  was anchored at `gray.1300` (~14:1 on white) — heavier than typical running copy
  and heavier than real product usage. `fg.default` is re-pegged to `gray.1000`
  (~9:1, a comfortable AAA body weight), and the old near-black step is preserved
  as a new **`fg.emphasized`** token for headings/key figures. `fg.muted`'s dark
  value drops one step to keep the `default`→`muted` hierarchy gap. `fg.subtle`
  and `fg.inverse` are unchanged. Migrate any text that needs maximum contrast
  from `fg.default` to `fg.emphasized`.

  **New `slate.*` tone ramp (`slate.0`–`slate.1500`) — deprecated migration shim.**
  A mode-aware companion to the raw `gray` primitives (each `slate.N` is `gray.N`
  in light and the desaturated counterpart of the mirrored step in dark). It is
  shipped **already `@deprecated`**: it exists only to give code that styles
  neutrals with a raw ramp a lossless landing spot and a clean codemod target onto
  the `fg`/`bg`/`border` role tokens (`slate.200`→`border.subtle`,
  `slate.900`→`fg.muted`, `slate.800`/`slate.1000`→`fg.default`, etc.). Do not use
  `slate.*` in new code; it will be removed once consumers migrate.

  **New `bg.sunken`** — sunken page wash for list/overview surfaces (gray floor in
  light so `bg.surface` cards read as raised; drops to the canvas floor in dark,
  where the `bg.*` ramp is compressed and `subtle` would otherwise invert the
  elevation).

  **New `primary.fill` / `primary.fillStrong`** — solid brand-blue fills for
  surfaces with white text/icons on top (modal headers, hero banners, brand
  badges). Unlike `primary.main`/`primary.dark` (which lighten ~2 stops in dark,
  correct for foreground but too light as a fill), these stay deep blue in dark.

  **`fg.subtle` dark a11y bump** — lifted from the straight mirror (~4.06:1 on
  `bg.muted`) to `#989DA9` (~4.6:1) so tertiary/helper text clears AA, while
  staying below `fg.muted` so the hierarchy holds. Light value unchanged.

  **Plain `bg`/`fg`/`border` DEFAULTs** — the bare Chakra globals (`html`
  background/text and `--global-color-border`) now rejoin our desaturated neutrals
  in dark instead of Chakra's off-palette black/gray. Light values repeat Chakra's
  own, so light is untouched. Kept out of the public `SemanticColorToken` contract
  (internal realignment, like `bg.panel`).

  **Global scrollbar styling** — a thin, transparent-track, rounded thumb that's
  mode-aware via the `slate` ramp, so scrollbars stop falling back to harsh raw
  browser chrome in dark.

  `SemanticColorToken` gains `fg.emphasized`, `slate.*`, `bg.sunken`, and
  `primary.fill*`. The dark body-variable fallbacks in `globalCss` are repointed to
  match `fg.default`/`bg.canvas`.

  Note: Chakra's `bg.emphasized` (used by its default `Skeleton`) still can't be
  overridden via `semanticTokens` here — `bg.raised` remains the canonical
  "strongly-raised" elevation token. A `Skeleton` recipe is the follow-up if dark
  skeletons need tuning.

- 57c14b9: feat: dark mode — semantic token layer, color-mode runtime, and full component adoption

  Adds first-class light/dark support to the design system.

  **Semantic tokens (`semanticTokens.colors`)**
  - New neutral tokens with `_dark`, mapped onto the existing `gray.0–1500` scale:
    `bg.{canvas,surface,subtle,muted,inverse}`, `fg.{default,muted,subtle,inverse}`,
    `border.{default,subtle,strong}`. Consume with zero app setup:
    `color="fg.default"`, `bg="bg.surface"`, `borderColor="border.default"`.
  - `_dark` variants added to the five brand semantics
    (`primary/secondary/danger/success/warning`); interactive/text steps lighten
    ~2 stops for AA on dark surfaces (`secondary.main` lifts to `violet.200` so
    secondary text/outline clears AA on the dark canvas).
  - Exported `SemanticColorToken` union (dotted-path names) for codemods/reviewers.

  **Color-mode runtime**
  - `LogicianProvider` now mounts a color-mode provider by default (backed by
    `next-themes`, added as a dependency). New props: `defaultColorMode`,
    `forcedColorMode` (for staged/force-light rollouts), `enableColorMode`.
  - New exports: `ColorModeProvider`, `useColorMode`, `useColorModeValue`,
    `ColorModeToggle`, and the `ColorMode` type.

  **Switch contract**
  - Strategy: class (`.dark` on `<html>`, the Chakra v3 default `_dark` selector).
  - Storage key: `logician-color-mode`. `system` resolution enabled.
    `disableTransitionOnChange` on. Logician owns `color-scheme` via
    `enableColorScheme` — consumers should not also write it; add
    `suppressHydrationWarning` to `<html>`.

  **Component dark-mode adoption**

  Every component now flips through the semantic tokens — verified by rendering all
  64 component stories in both modes.
  - _Surfaces & overlays_: Card, Input, Textarea, Select/Combobox, Section/Page
    loaders, Table, RadialProgress, ErrorFallback card, SegmentedControl track,
    RangeDatePicker popover; overlays (Menu/Modal/Popover/Toast) realign onto the
    slate scale via a `bg.panel` `_dark` override. The Menu uses a dark drop
    shadow in dark mode (was a near-white glow).
  - _Text & icons_: foreground colors migrated to `fg.*` across Typography
    (Text/Subtitle/Subtext/H3), Button/Chip/Tag/Badge neutral variants, FormLabel,
    MaxLengthIndicator, Table head/body, IconButton, Tabs, SegmentedControl,
    FileItem, FileList, MonthPicker, Code, CodeTabs, SeeMoreButton, ErrorFallback,
    DatePickers, Markdown/MDXEditor content, and Menu items.
  - _Borders & dividers_: migrated to `border.*` across FileInput, Popover
    (content + arrow), TabList, Avatar, MenuList, ModalFooter, FileList, FileItem,
    Collapsible, TableContainer, SeeMoreButton, SliderThumb, Checkbox.
  - _Neutral soft fills_ (Button/Chip/Tag) flip their surface + border instead of
    leaving light-on-light text on dark.
  - _LineGraph_ feeds recharts CSS-var strings (`var(--chakra-colors-*)`) for axis
    labels and grid, since recharts does not resolve Chakra tokens.

  **Contrast / accessibility (also affects light mode)**

  A WCAG pass on the dark-mode pairs drove a few brand adjustments that, by
  design, also apply in light:
  - Solid `Button`/`IconButton`/`Chip`/`Tag` fills are pinned to their saturated
    primitive steps so they are mode-invariant (they no longer lighten to the
    bright `*.300` step in dark, which had dropped white-on-fill contrast to
    ~1.8–4.5:1). White labels keep their light-mode contrast in both modes.
  - Solid **warning** uses a dark label (`gold.900`) in both light and dark —
    white-on-gold was 2.39:1 (failing AA in _both_ modes); it is now 6.7:1.
  - Checkbox unchecked-border and disabled-fill tuned to flip and clear the 3:1
    non-text-contrast bar on dark.

  **Light-mode safety**
  - Additive only: no primitive (`gray.0–1500`, brand palettes) or existing
    semantic token was renamed or removed.
  - Light rendering is preserved except for small, deliberate changes:
    - solid **warning** buttons/chips/tags now use a dark label instead of white
      (the AA fix above);
    - a handful of text/border values shift by ~1 tonal step where no exact
      semantic token matched the previous primitive.
  - `globalCss` gains a `.dark` body-variable block (no effect in light) and the
    body text color references `fg.default` (resolves to the same `gray.1300` in
    light).

- b38a504: feat(theme): add `bg.raised` token; fix SegmentedControl dark-mode selection

  **New semantic token `bg.raised`** — a strongly-raised neutral surface one level
  above `bg.surface` (`white` in light, `gray.1100` in dark). It exists because
  the `bg.*` dark ramp is compressed such that `bg.surface` (`gray.1400`) is
  _darker_ than `bg.subtle` (`gray.1300`), so there was no token for a neutral
  element that reads as lifted above a subtle fill in dark. Added to the exported
  `SemanticColorToken` contract. (Named `raised` rather than Chakra's `emphasized`
  because that default token name can't be overridden via `semanticTokens` in this
  setup — it keeps resolving to Chakra's own `gray.200`.)

  **SegmentedControl dark-mode selection.** Previously the selected indicator used
  `bg.surface`, which in dark resolves _darker_ than the track, so the active
  segment looked recessed and was barely distinguishable — and the `md` drop
  shadow is invisible on a dark canvas. The indicator now rides on `bg.raised`, so
  the selected thumb reads as lifted above the `bg.subtle` track in both modes.
  Dark mode additionally gains a soft ambient shadow + translucent-white hairline
  edge on the thumb (a drop shadow alone doesn't register on dark), and a
  translucent-white hairline ring on the track so its bounds stay visible on any
  dark surface — without it the track vanishes on a same-or-lighter dark surface
  (e.g. a `bg.surface` card) and the control looks like floating text. Both rings
  are box-shadows, not borders, so the matched item-height math is preserved.

  Light mode is unchanged (verified pixel-identical; the dark-only treatment is
  scoped to `.dark`, and `bg.raised` resolves to the same `white` the indicator
  already used in light).

- f4911e5: feat(table): move the table baseline into the theme's `table` slot recipe

  A no-prop `<Table>` now renders the correct header/border/text/hover in both
  light and dark mode — consumers should only override for genuine per-row
  state or layout, instead of hand-rolling header bg, row borders, hover and
  row tints at every call site.
  - **Recipe base owns the defaults** (`theme.slotRecipes.table`, merged over
    Chakra's default recipe): `columnHeader` → `fg.muted` + medium weight +
    `bg.subtle` header surface + `border.subtle` bottom hairline; `row` →
    `border.subtle` bottom border; body text inherits `fg.default`. Chakra's
    `line` variant row bg (raw `bg` token — pure black in dark mode) is
    overridden to transparent so the surface behind the table shows through.
  - **Hover follows interactivity automatically**: `<Tr>` sets
    `data-interactive` when it receives `onClick` / `role="button"` /
    `tabIndex`, and the recipe keys cursor, `bg.muted` hover and a
    focus-visible outline off `&[data-interactive]`. Static tables never
    highlight.
  - **Row-state prop**: `<Tr state="selected" | "invalid" | "highlighted">`
    maps to new mode-aware semantic tokens `bg.selected` (← primary.lightest),
    `bg.invalid.subtle` (← danger.lightest) and `bg.highlighted`
    (← warning.lightest) — replaces hand-picked `primary.*`/`danger.*` tints.
  - **Sticky header**: `<Thead sticky>` pins the header
    (`position: sticky; top: 0`, opaque surface bg, hairline shadow so the
    collapsed border doesn't vanish on scroll).
  - **`Tr` forwards its ref**, so dnd-kit rows no longer need to drop to the
    raw Chakra `Table.Row`.
  - Sticky-column header cells now use the `bg.subtle` header surface instead
    of `bg.surface`, matching the rest of the header row.

  Audit note: the brand tint ramps (`*.lightest`/`*.extralight`/…) already
  carry `_dark` values (e.g. `primary.lightest` → `blue.900`), so the new
  state tokens inherit correct dark-mode tints.

### Patch Changes

- e0d64fe: fix(dark-mode): make Card edge visible + soften danger solid saturation
  - **Card border** `border.subtle` → `border.default`. `border.subtle`'s `_dark`
    step (`gray.1300` `#1E2433`) is nearly invisible on `bg.surface` in dark, so
    cards blended into the canvas (the card has no shadow — the border is its only
    boundary). `border.default` gives the card a discernible edge in both modes
    (light `gray.200` → `gray.300`; dark `gray.1300` → `gray.1100`). The `gradient`
    Card variant keeps its `primary.light` border.
  - **Danger solid saturation** lowered one notch: `rose.500` `#D01721` → `#C1232C`
    and `rose.600` `#A6121A` → `#9C1C23` (the solid destructive button's rest/hover
    fills, and `danger.main`). Luminance-preserving desaturation, so contrast with
    white labels is essentially unchanged (~5.5:1, AA). The deprecated `red.*`
    alias is kept in sync. Text/active steps (`rose.700+`) and light tints are
    untouched.

- 88b9e82: fix(dark-mode): flip remaining light-only cosmetic spots

  A few non-flipping bits stayed light on the dark canvas; map them to semantic
  tokens so they follow the mode:
  - `InlineCode` chip background `gray.50` → `bg.subtle`.
  - `CopyableCode`'s sticky copy-button fade gradient ended in `#fff` → now the
    `bg.surface` CSS var, so it fades into the card instead of flashing white.
  - `MDXEditor` block-type select: the toolbar trigger and its portaled dropdown
    popup/items now resolve onto `bg.surface`/`fg.default` (with a `bg.muted`
    highlight) instead of mdxeditor's default white.

  Light mode is unchanged (all values resolve to their previous light colors).

- 233077f: fix(dark-mode): migrate remaining non-flipping primitives to semantic tokens

  A full-repo scan surfaced color values that stayed fixed across modes; map them
  to semantic tokens so they flip. Two were dark-mode bugs:
  - `SegmentedControl` selected-segment label was `gray.1500` (near-black) on the
    dark indicator → now `fg.default`, legible in both modes.
  - `Card` `gradient` variant was a hardcoded light gradient (`#F5F8FD→#FFF`) → now
    `bg.subtle → bg.surface` with a `primary.light` border, so it flips.

  Plus: CollapsibleTrigger hover, FileInput upload area, InfoSprinkle icon,
  Pagination nav arrows, DatePicker calendar icons, PinInput border, and the
  neutral progress/slider/switch/spinner/radial-progress **tracks** (`gray.200`
  family → `bg.muted`). White slider knobs and brand/solid fills are intentionally
  left as-is (they must stay visible / are mode-invariant by design). Light mode
  is preserved aside from ~1-step token-mapping shifts.

- 9d7094e: fix(dark-mode): brighten `fg.muted` in dark from `gray.400` to `gray.300`

  Secondary text (`fg.muted`) read as too dim on the dark canvas, sitting too far
  below `fg.default` (`gray.200`). Lifting its `_dark` step to `gray.300` restores
  the one-step hierarchy gap that light mode has (default → muted) while keeping
  well clear of AA (~12.8:1 on `bg.canvas`, ~11.7:1 on `bg.surface`). Light value
  (`gray.900`) is unchanged, so light mode is unaffected.

- fbf170f: fix(dark-mode): flip FileInput upload panel + LineGraph tooltip label

  Two non-flipping colors the earlier scan missed:
  - `FileInput` inner upload panel was hardcoded `rgba(255, 255, 255, 0.85)` — a white
    block on the image/video pages that never flipped in dark mode (consumers were
    patching it with a scoped `_dark` CSS override on `containerStyle`). It now uses
    `color-mix(in srgb, var(--chakra-colors-bg-surface) 85%, transparent)`, so it flips
    with the mode while keeping the 85% translucency that lets `bgImage` peek through on
    hover. Light mode is unchanged.
  - `LineGraph` tooltip label was `color: 'gray.1500'`, an invalid CSS value recharts
    can't resolve (it doesn't resolve Chakra tokens — the axes already use CSS vars for
    this reason). Switched to `var(--chakra-colors-gray-1500)`.

  Docs: `src/theme/claude.md` and `src/components/claude.md` now document the neutral
  `bg.*`/`fg.*`/`border.*` semantic tokens and direct contributors to use them (instead
  of raw `gray.*`/`white`) so new components flip in dark mode by default.

- c1afdc6: fix(InfoSprinkle): open on tap on touch devices

  `InfoSprinkle` is built on Chakra's `HoverCard`, whose underlying machine opens
  on mouse hover and on focus but ignores touch pointers. Browsers that focus the
  trigger on tap (e.g. Android Chrome) opened it anyway, but those that don't focus
  buttons on tap (e.g. iOS Safari) never did. The trigger now opens the card on tap
  on non-hover devices, while keeping the existing hover-to-open behaviour on
  desktop; dismissal continues to use the HoverCard's own tap-outside / blur
  handling. `open` / `defaultOpen` / `onOpenChange` continue to work for controlled
  usage, and any `iconButtonProps.onClick` you pass is still called.

  Also exports a new `useHasHover` hook used to detect hover-capable pointers.

- 04db3be: fix(Input): allow callers to override the resting `borderColor`

  `Input` hardcoded its resting border (`danger.main` when invalid, otherwise the
  `{ base: 'gray.400', _dark: 'gray.1100' }` mode-aware default), so a `borderColor`
  prop passed by a caller could not reliably set the default border. The prop is now
  destructured and used as `borderColor ?? (invalid ? 'danger.main' : <default>)`,
  so an explicit value wins while the invalid and light/dark fallbacks are
  preserved.

- 73b3713: fix(dark-mode): make MDXEditor toolbar icons follow the color mode

  mdxeditor colors its toolbar icons with its own `--baseTextContrast` (its
  internal slate scale), which doesn't track our color mode. In dark mode every
  toolbar icon stayed near-black (`#1c2024`) and all but vanished against the dark
  toolbar — only undo/redo read at all, because their disabled state used a
  different (lighter) token.

  Flip the toolbar svgs onto the semantic `fg.default` token (and disabled
  buttons onto `fg.subtle`) so they resolve per color mode like the editor body
  text. The hover / pressed / toggled-on button backgrounds had the same problem
  (mdxeditor's `--baseBgActive` went light-grey in dark mode, hiding the icons on
  hover); those now use the semantic `bg.muted` hover token. Light mode is
  unchanged.

- 5c8b582: docs(theme): reposition `slate.*` as a supported foundational neutral family (un-deprecate)

  `slate.*` shipped in 3.1.0-alpha.11 marked `@deprecated` — framed as a temporary
  migration shim to be codemodded onto the `fg`/`bg`/`border` role tokens. That was
  premature: `slate` and the role tokens are **distinct ramps**, not redundant
  copies. They agree on light values but diverge in dark — `slate` is a mechanical
  halved-saturation mirror, while the role tokens carry hand-tuned dark values (AA
  bumps, the `fg` re-peg, hierarchy spacing). So a blanket `slate→role` migration
  is not value-neutral and isn't desirable.

  `slate.*` is now a **first-class, supported foundational neutral family**: a
  mode-aware tonal scale alongside the raw `gray.*` primitives. Guidance: prefer a
  role token (`fg`/`bg`/`border`) when one matches the intent; reach for `slate.N`
  when you need a specific neutral step no role names (the mode-aware equivalent of
  dropping to a raw `gray.N`).

  No value or rendering changes — only the `@deprecated` annotations on the token,
  the `SemanticColorToken` type, and the docs are removed/repositioned.

- 01fa8b4: fix(dark-mode): soften default text color (gray.50 → gray.200)

  Primary text on the dark canvas resolved to `gray.50` (~18.3:1) — brighter than
  the light-mode baseline (~15.3:1) and close to pure white, which reads as harsh
  and causes glare/halation on longer text. `fg.default`'s `_dark` value now
  resolves to `gray.200` (~15.4:1 on the canvas), matching the light-mode contrast
  while staying AAA. The `.dark` body-text fallback in `globalCss` is aligned to
  match. Light mode is unchanged, and `fg.muted`/`fg.subtle` are untouched so the
  text hierarchy is preserved.

- fdd7b3f: fix(Textarea): allow callers to override the resting `borderColor`

  `Textarea` hardcoded its resting border (`danger.main` when invalid, otherwise the
  `{ base: 'gray.400', _dark: 'gray.1100' }` mode-aware default), mirroring `Input`.
  The `borderColor` prop is now destructured and used as
  `borderColor ?? (invalid ? 'danger.main' : <default>)`, so an explicit value wins
  while the invalid and light/dark fallbacks are preserved. This matches the
  behavior added to `Input`.

## 3.1.0-alpha.12

### Patch Changes

- 5c8b582: docs(theme): reposition `slate.*` as a supported foundational neutral family (un-deprecate)

  `slate.*` shipped in 3.1.0-alpha.11 marked `@deprecated` — framed as a temporary
  migration shim to be codemodded onto the `fg`/`bg`/`border` role tokens. That was
  premature: `slate` and the role tokens are **distinct ramps**, not redundant
  copies. They agree on light values but diverge in dark — `slate` is a mechanical
  halved-saturation mirror, while the role tokens carry hand-tuned dark values (AA
  bumps, the `fg` re-peg, hierarchy spacing). So a blanket `slate→role` migration
  is not value-neutral and isn't desirable.

  `slate.*` is now a **first-class, supported foundational neutral family**: a
  mode-aware tonal scale alongside the raw `gray.*` primitives. Guidance: prefer a
  role token (`fg`/`bg`/`border`) when one matches the intent; reach for `slate.N`
  when you need a specific neutral step no role names (the mode-aware equivalent of
  dropping to a raw `gray.N`).

  No value or rendering changes — only the `@deprecated` annotations on the token,
  the `SemanticColorToken` type, and the docs are removed/repositioned.

## 3.1.0-alpha.11

### Minor Changes

- 1350bbc: feat(theme): desaturated dark neutrals, `slate.*` ramp, `bg.sunken`, and `primary.fill*`

  Folds the generic dark-mode token work that factchat had been carrying as local
  `semanticTokens` overrides back into the design system, so consumers get them as
  defaults without re-declaring tokens.

  **Desaturated dark neutrals (visual change in dark mode).** The blue-tinted
  `gray` ramp reads correctly in light but turns muddy/over-chromatic as a dark
  surface. Every dark-mode neutral now resolves to a halved-saturation mirror of
  the `gray` step it referenced before (new `desaturatedGray` single-source map):
  the `_dark` of `bg.{canvas,surface,raised,subtle,muted,inverse,panel}`,
  `fg.{default,muted,inverse}`, and `border.{default,subtle,strong}`. **Light mode
  is byte-for-byte unchanged** (every `base`/`_light` still references
  `{colors.gray.*}` verbatim); only dark-mode rendering shifts, and only for
  neutrals — chromatic state tints (`bg.selected/invalid/highlighted`) are
  intentionally left alone.

  **Re-pegged `fg.*` text scale (light-mode change for all consumers).** Body text
  was anchored at `gray.1300` (~14:1 on white) — heavier than typical running copy
  and heavier than real product usage. `fg.default` is re-pegged to `gray.1000`
  (~9:1, a comfortable AAA body weight), and the old near-black step is preserved
  as a new **`fg.emphasized`** token for headings/key figures. `fg.muted`'s dark
  value drops one step to keep the `default`→`muted` hierarchy gap. `fg.subtle`
  and `fg.inverse` are unchanged. Migrate any text that needs maximum contrast
  from `fg.default` to `fg.emphasized`.

  **New `slate.*` tone ramp (`slate.0`–`slate.1500`) — deprecated migration shim.**
  A mode-aware companion to the raw `gray` primitives (each `slate.N` is `gray.N`
  in light and the desaturated counterpart of the mirrored step in dark). It is
  shipped **already `@deprecated`**: it exists only to give code that styles
  neutrals with a raw ramp a lossless landing spot and a clean codemod target onto
  the `fg`/`bg`/`border` role tokens (`slate.200`→`border.subtle`,
  `slate.900`→`fg.muted`, `slate.800`/`slate.1000`→`fg.default`, etc.). Do not use
  `slate.*` in new code; it will be removed once consumers migrate.

  **New `bg.sunken`** — sunken page wash for list/overview surfaces (gray floor in
  light so `bg.surface` cards read as raised; drops to the canvas floor in dark,
  where the `bg.*` ramp is compressed and `subtle` would otherwise invert the
  elevation).

  **New `primary.fill` / `primary.fillStrong`** — solid brand-blue fills for
  surfaces with white text/icons on top (modal headers, hero banners, brand
  badges). Unlike `primary.main`/`primary.dark` (which lighten ~2 stops in dark,
  correct for foreground but too light as a fill), these stay deep blue in dark.

  **`fg.subtle` dark a11y bump** — lifted from the straight mirror (~4.06:1 on
  `bg.muted`) to `#989DA9` (~4.6:1) so tertiary/helper text clears AA, while
  staying below `fg.muted` so the hierarchy holds. Light value unchanged.

  **Plain `bg`/`fg`/`border` DEFAULTs** — the bare Chakra globals (`html`
  background/text and `--global-color-border`) now rejoin our desaturated neutrals
  in dark instead of Chakra's off-palette black/gray. Light values repeat Chakra's
  own, so light is untouched. Kept out of the public `SemanticColorToken` contract
  (internal realignment, like `bg.panel`).

  **Global scrollbar styling** — a thin, transparent-track, rounded thumb that's
  mode-aware via the `slate` ramp, so scrollbars stop falling back to harsh raw
  browser chrome in dark.

  `SemanticColorToken` gains `fg.emphasized`, `slate.*`, `bg.sunken`, and
  `primary.fill*`. The dark body-variable fallbacks in `globalCss` are repointed to
  match `fg.default`/`bg.canvas`.

  Note: Chakra's `bg.emphasized` (used by its default `Skeleton`) still can't be
  overridden via `semanticTokens` here — `bg.raised` remains the canonical
  "strongly-raised" elevation token. A `Skeleton` recipe is the follow-up if dark
  skeletons need tuning.

## 3.1.0-alpha.10

### Minor Changes

- b38a504: feat(theme): add `bg.raised` token; fix SegmentedControl dark-mode selection

  **New semantic token `bg.raised`** — a strongly-raised neutral surface one level
  above `bg.surface` (`white` in light, `gray.1100` in dark). It exists because
  the `bg.*` dark ramp is compressed such that `bg.surface` (`gray.1400`) is
  _darker_ than `bg.subtle` (`gray.1300`), so there was no token for a neutral
  element that reads as lifted above a subtle fill in dark. Added to the exported
  `SemanticColorToken` contract. (Named `raised` rather than Chakra's `emphasized`
  because that default token name can't be overridden via `semanticTokens` in this
  setup — it keeps resolving to Chakra's own `gray.200`.)

  **SegmentedControl dark-mode selection.** Previously the selected indicator used
  `bg.surface`, which in dark resolves _darker_ than the track, so the active
  segment looked recessed and was barely distinguishable — and the `md` drop
  shadow is invisible on a dark canvas. The indicator now rides on `bg.raised`, so
  the selected thumb reads as lifted above the `bg.subtle` track in both modes.
  Dark mode additionally gains a soft ambient shadow + translucent-white hairline
  edge on the thumb (a drop shadow alone doesn't register on dark), and a
  translucent-white hairline ring on the track so its bounds stay visible on any
  dark surface — without it the track vanishes on a same-or-lighter dark surface
  (e.g. a `bg.surface` card) and the control looks like floating text. Both rings
  are box-shadows, not borders, so the matched item-height math is preserved.

  Light mode is unchanged (verified pixel-identical; the dark-only treatment is
  scoped to `.dark`, and `bg.raised` resolves to the same `white` the indicator
  already used in light).

## 3.1.0-alpha.9

### Patch Changes

- c1afdc6: fix(InfoSprinkle): open on tap on touch devices

  `InfoSprinkle` is built on Chakra's `HoverCard`, whose underlying machine opens
  on mouse hover and on focus but ignores touch pointers. Browsers that focus the
  trigger on tap (e.g. Android Chrome) opened it anyway, but those that don't focus
  buttons on tap (e.g. iOS Safari) never did. The trigger now opens the card on tap
  on non-hover devices, while keeping the existing hover-to-open behaviour on
  desktop; dismissal continues to use the HoverCard's own tap-outside / blur
  handling. `open` / `defaultOpen` / `onOpenChange` continue to work for controlled
  usage, and any `iconButtonProps.onClick` you pass is still called.

  Also exports a new `useHasHover` hook used to detect hover-capable pointers.

## 3.1.0-alpha.8

### Patch Changes

- 73b3713: fix(dark-mode): make MDXEditor toolbar icons follow the color mode

  mdxeditor colors its toolbar icons with its own `--baseTextContrast` (its
  internal slate scale), which doesn't track our color mode. In dark mode every
  toolbar icon stayed near-black (`#1c2024`) and all but vanished against the dark
  toolbar — only undo/redo read at all, because their disabled state used a
  different (lighter) token.

  Flip the toolbar svgs onto the semantic `fg.default` token (and disabled
  buttons onto `fg.subtle`) so they resolve per color mode like the editor body
  text. The hover / pressed / toggled-on button backgrounds had the same problem
  (mdxeditor's `--baseBgActive` went light-grey in dark mode, hiding the icons on
  hover); those now use the semantic `bg.muted` hover token. Light mode is
  unchanged.

## 3.1.0-alpha.7

### Minor Changes

- f4911e5: feat(table): move the table baseline into the theme's `table` slot recipe

  A no-prop `<Table>` now renders the correct header/border/text/hover in both
  light and dark mode — consumers should only override for genuine per-row
  state or layout, instead of hand-rolling header bg, row borders, hover and
  row tints at every call site.
  - **Recipe base owns the defaults** (`theme.slotRecipes.table`, merged over
    Chakra's default recipe): `columnHeader` → `fg.muted` + medium weight +
    `bg.subtle` header surface + `border.subtle` bottom hairline; `row` →
    `border.subtle` bottom border; body text inherits `fg.default`. Chakra's
    `line` variant row bg (raw `bg` token — pure black in dark mode) is
    overridden to transparent so the surface behind the table shows through.
  - **Hover follows interactivity automatically**: `<Tr>` sets
    `data-interactive` when it receives `onClick` / `role="button"` /
    `tabIndex`, and the recipe keys cursor, `bg.muted` hover and a
    focus-visible outline off `&[data-interactive]`. Static tables never
    highlight.
  - **Row-state prop**: `<Tr state="selected" | "invalid" | "highlighted">`
    maps to new mode-aware semantic tokens `bg.selected` (← primary.lightest),
    `bg.invalid.subtle` (← danger.lightest) and `bg.highlighted`
    (← warning.lightest) — replaces hand-picked `primary.*`/`danger.*` tints.
  - **Sticky header**: `<Thead sticky>` pins the header
    (`position: sticky; top: 0`, opaque surface bg, hairline shadow so the
    collapsed border doesn't vanish on scroll).
  - **`Tr` forwards its ref**, so dnd-kit rows no longer need to drop to the
    raw Chakra `Table.Row`.
  - Sticky-column header cells now use the `bg.subtle` header surface instead
    of `bg.surface`, matching the rest of the header row.

  Audit note: the brand tint ramps (`*.lightest`/`*.extralight`/…) already
  carry `_dark` values (e.g. `primary.lightest` → `blue.900`), so the new
  state tokens inherit correct dark-mode tints.

## 3.1.0-alpha.6

### Patch Changes

- e0d64fe: fix(dark-mode): make Card edge visible + soften danger solid saturation
  - **Card border** `border.subtle` → `border.default`. `border.subtle`'s `_dark`
    step (`gray.1300` `#1E2433`) is nearly invisible on `bg.surface` in dark, so
    cards blended into the canvas (the card has no shadow — the border is its only
    boundary). `border.default` gives the card a discernible edge in both modes
    (light `gray.200` → `gray.300`; dark `gray.1300` → `gray.1100`). The `gradient`
    Card variant keeps its `primary.light` border.
  - **Danger solid saturation** lowered one notch: `rose.500` `#D01721` → `#C1232C`
    and `rose.600` `#A6121A` → `#9C1C23` (the solid destructive button's rest/hover
    fills, and `danger.main`). Luminance-preserving desaturation, so contrast with
    white labels is essentially unchanged (~5.5:1, AA). The deprecated `red.*`
    alias is kept in sync. Text/active steps (`rose.700+`) and light tints are
    untouched.

## 3.1.0-alpha.5

### Patch Changes

- 9d7094e: fix(dark-mode): brighten `fg.muted` in dark from `gray.400` to `gray.300`

  Secondary text (`fg.muted`) read as too dim on the dark canvas, sitting too far
  below `fg.default` (`gray.200`). Lifting its `_dark` step to `gray.300` restores
  the one-step hierarchy gap that light mode has (default → muted) while keeping
  well clear of AA (~12.8:1 on `bg.canvas`, ~11.7:1 on `bg.surface`). Light value
  (`gray.900`) is unchanged, so light mode is unaffected.

## 3.1.0-alpha.4

### Patch Changes

- fbf170f: fix(dark-mode): flip FileInput upload panel + LineGraph tooltip label

  Two non-flipping colors the earlier scan missed:
  - `FileInput` inner upload panel was hardcoded `rgba(255, 255, 255, 0.85)` — a white
    block on the image/video pages that never flipped in dark mode (consumers were
    patching it with a scoped `_dark` CSS override on `containerStyle`). It now uses
    `color-mix(in srgb, var(--chakra-colors-bg-surface) 85%, transparent)`, so it flips
    with the mode while keeping the 85% translucency that lets `bgImage` peek through on
    hover. Light mode is unchanged.
  - `LineGraph` tooltip label was `color: 'gray.1500'`, an invalid CSS value recharts
    can't resolve (it doesn't resolve Chakra tokens — the axes already use CSS vars for
    this reason). Switched to `var(--chakra-colors-gray-1500)`.

  Docs: `src/theme/claude.md` and `src/components/claude.md` now document the neutral
  `bg.*`/`fg.*`/`border.*` semantic tokens and direct contributors to use them (instead
  of raw `gray.*`/`white`) so new components flip in dark mode by default.

## 3.1.0-alpha.3

### Patch Changes

- fdd7b3f: fix(Textarea): allow callers to override the resting `borderColor`

  `Textarea` hardcoded its resting border (`danger.main` when invalid, otherwise the
  `{ base: 'gray.400', _dark: 'gray.1100' }` mode-aware default), mirroring `Input`.
  The `borderColor` prop is now destructured and used as
  `borderColor ?? (invalid ? 'danger.main' : <default>)`, so an explicit value wins
  while the invalid and light/dark fallbacks are preserved. This matches the
  behavior added to `Input`.

## 3.1.0-alpha.2

### Patch Changes

- 04db3be: fix(Input): allow callers to override the resting `borderColor`

  `Input` hardcoded its resting border (`danger.main` when invalid, otherwise the
  `{ base: 'gray.400', _dark: 'gray.1100' }` mode-aware default), so a `borderColor`
  prop passed by a caller could not reliably set the default border. The prop is now
  destructured and used as `borderColor ?? (invalid ? 'danger.main' : <default>)`,
  so an explicit value wins while the invalid and light/dark fallbacks are
  preserved.

## 3.1.0-alpha.1

### Patch Changes

- 88b9e82: fix(dark-mode): flip remaining light-only cosmetic spots

  A few non-flipping bits stayed light on the dark canvas; map them to semantic
  tokens so they follow the mode:
  - `InlineCode` chip background `gray.50` → `bg.subtle`.
  - `CopyableCode`'s sticky copy-button fade gradient ended in `#fff` → now the
    `bg.surface` CSS var, so it fades into the card instead of flashing white.
  - `MDXEditor` block-type select: the toolbar trigger and its portaled dropdown
    popup/items now resolve onto `bg.surface`/`fg.default` (with a `bg.muted`
    highlight) instead of mdxeditor's default white.

  Light mode is unchanged (all values resolve to their previous light colors).

- 233077f: fix(dark-mode): migrate remaining non-flipping primitives to semantic tokens

  A full-repo scan surfaced color values that stayed fixed across modes; map them
  to semantic tokens so they flip. Two were dark-mode bugs:
  - `SegmentedControl` selected-segment label was `gray.1500` (near-black) on the
    dark indicator → now `fg.default`, legible in both modes.
  - `Card` `gradient` variant was a hardcoded light gradient (`#F5F8FD→#FFF`) → now
    `bg.subtle → bg.surface` with a `primary.light` border, so it flips.

  Plus: CollapsibleTrigger hover, FileInput upload area, InfoSprinkle icon,
  Pagination nav arrows, DatePicker calendar icons, PinInput border, and the
  neutral progress/slider/switch/spinner/radial-progress **tracks** (`gray.200`
  family → `bg.muted`). White slider knobs and brand/solid fills are intentionally
  left as-is (they must stay visible / are mode-invariant by design). Light mode
  is preserved aside from ~1-step token-mapping shifts.

- 01fa8b4: fix(dark-mode): soften default text color (gray.50 → gray.200)

  Primary text on the dark canvas resolved to `gray.50` (~18.3:1) — brighter than
  the light-mode baseline (~15.3:1) and close to pure white, which reads as harsh
  and causes glare/halation on longer text. `fg.default`'s `_dark` value now
  resolves to `gray.200` (~15.4:1 on the canvas), matching the light-mode contrast
  while staying AAA. The `.dark` body-text fallback in `globalCss` is aligned to
  match. Light mode is unchanged, and `fg.muted`/`fg.subtle` are untouched so the
  text hierarchy is preserved.

## 3.1.0-alpha.0

### Minor Changes

- 57c14b9: feat: dark mode — semantic token layer, color-mode runtime, and full component adoption

  Adds first-class light/dark support to the design system.

  **Semantic tokens (`semanticTokens.colors`)**
  - New neutral tokens with `_dark`, mapped onto the existing `gray.0–1500` scale:
    `bg.{canvas,surface,subtle,muted,inverse}`, `fg.{default,muted,subtle,inverse}`,
    `border.{default,subtle,strong}`. Consume with zero app setup:
    `color="fg.default"`, `bg="bg.surface"`, `borderColor="border.default"`.
  - `_dark` variants added to the five brand semantics
    (`primary/secondary/danger/success/warning`); interactive/text steps lighten
    ~2 stops for AA on dark surfaces (`secondary.main` lifts to `violet.200` so
    secondary text/outline clears AA on the dark canvas).
  - Exported `SemanticColorToken` union (dotted-path names) for codemods/reviewers.

  **Color-mode runtime**
  - `LogicianProvider` now mounts a color-mode provider by default (backed by
    `next-themes`, added as a dependency). New props: `defaultColorMode`,
    `forcedColorMode` (for staged/force-light rollouts), `enableColorMode`.
  - New exports: `ColorModeProvider`, `useColorMode`, `useColorModeValue`,
    `ColorModeToggle`, and the `ColorMode` type.

  **Switch contract**
  - Strategy: class (`.dark` on `<html>`, the Chakra v3 default `_dark` selector).
  - Storage key: `logician-color-mode`. `system` resolution enabled.
    `disableTransitionOnChange` on. Logician owns `color-scheme` via
    `enableColorScheme` — consumers should not also write it; add
    `suppressHydrationWarning` to `<html>`.

  **Component dark-mode adoption**

  Every component now flips through the semantic tokens — verified by rendering all
  64 component stories in both modes.
  - _Surfaces & overlays_: Card, Input, Textarea, Select/Combobox, Section/Page
    loaders, Table, RadialProgress, ErrorFallback card, SegmentedControl track,
    RangeDatePicker popover; overlays (Menu/Modal/Popover/Toast) realign onto the
    slate scale via a `bg.panel` `_dark` override. The Menu uses a dark drop
    shadow in dark mode (was a near-white glow).
  - _Text & icons_: foreground colors migrated to `fg.*` across Typography
    (Text/Subtitle/Subtext/H3), Button/Chip/Tag/Badge neutral variants, FormLabel,
    MaxLengthIndicator, Table head/body, IconButton, Tabs, SegmentedControl,
    FileItem, FileList, MonthPicker, Code, CodeTabs, SeeMoreButton, ErrorFallback,
    DatePickers, Markdown/MDXEditor content, and Menu items.
  - _Borders & dividers_: migrated to `border.*` across FileInput, Popover
    (content + arrow), TabList, Avatar, MenuList, ModalFooter, FileList, FileItem,
    Collapsible, TableContainer, SeeMoreButton, SliderThumb, Checkbox.
  - _Neutral soft fills_ (Button/Chip/Tag) flip their surface + border instead of
    leaving light-on-light text on dark.
  - _LineGraph_ feeds recharts CSS-var strings (`var(--chakra-colors-*)`) for axis
    labels and grid, since recharts does not resolve Chakra tokens.

  **Contrast / accessibility (also affects light mode)**

  A WCAG pass on the dark-mode pairs drove a few brand adjustments that, by
  design, also apply in light:
  - Solid `Button`/`IconButton`/`Chip`/`Tag` fills are pinned to their saturated
    primitive steps so they are mode-invariant (they no longer lighten to the
    bright `*.300` step in dark, which had dropped white-on-fill contrast to
    ~1.8–4.5:1). White labels keep their light-mode contrast in both modes.
  - Solid **warning** uses a dark label (`gold.900`) in both light and dark —
    white-on-gold was 2.39:1 (failing AA in _both_ modes); it is now 6.7:1.
  - Checkbox unchecked-border and disabled-fill tuned to flip and clear the 3:1
    non-text-contrast bar on dark.

  **Light-mode safety**
  - Additive only: no primitive (`gray.0–1500`, brand palettes) or existing
    semantic token was renamed or removed.
  - Light rendering is preserved except for small, deliberate changes:
    - solid **warning** buttons/chips/tags now use a dark label instead of white
      (the AA fix above);
    - a handful of text/border values shift by ~1 tonal step where no exact
      semantic token matched the previous primitive.
  - `globalCss` gains a `.dark` body-variable block (no effect in light) and the
    body text color references `fg.default` (resolves to the same `gray.1300` in
    light).

## 3.0.2

### Patch Changes

- ae69640: fix(Textarea): allow callers to override the resting `borderColor`

  `Textarea` hardcoded its resting border to `gray.400` (or `danger.main` when
  invalid), mirroring `Input`. The `borderColor` prop is now destructured and used
  as `borderColor ?? (invalid ? 'danger.main' : 'gray.400')`, so an explicit value
  wins while the invalid and default fallbacks are preserved. This matches the
  behavior added to `Input`.

## 3.0.1

### Patch Changes

- b968351: fix(Input): allow callers to override the resting `borderColor`

  `Input` hardcoded its resting border to `gray.400` (or `danger.main` when
  invalid), so a `borderColor` prop passed by a caller could not reliably set the
  default border. The prop is now destructured and used as `borderColor ?? (invalid
? 'danger.main' : 'gray.400')`, so an explicit value wins while the invalid and
  default fallbacks are preserved.

## 3.0.0

### Major Changes

- a827f0f: feat!: Chakra UI v3 migration with Golden Ratio Color System

  Complete migration to Chakra UI v3 with comprehensive design system overhaul and component architecture improvements.

  ## Breaking Changes

  ### Dependencies
  - **Chakra UI**: v2.8 → v3.3 (major upgrade)
  - **Removed peer dependencies**: `@emotion/styled`, `framer-motion` (no longer required in Chakra v3)
  - **Next.js**: Now supports Next.js 16 (peer dependency range extended to `^13.0.0 || ^14.0.0 || ^15.0.0 || ^16.0.0`)
    - All Next.js navigation APIs (`useRouter`, `usePathname`, `useSearchParams`) and `next/link` remain fully compatible
    - No breaking changes to Next.js integration in logician-ui components
  - **chakra-dayzed-datepicker**: upgraded to v3.0.0 for Chakra v3 compatibility

  ### Removed Components

  The following components have been removed:
  - **Alert** - Use Chakra UI's native Alert component instead
  - **AutowidthInput** - Functionality can be achieved with regular Input
  - **Carousel** & **CarouselModal** - Use external carousel libraries
  - **Chip** - Replaced by enhanced Tag component with variants
  - **DataField** - Use Field component from Chakra v3
  - **GuideCue** - Use Tooltip or Popover components
  - **UrlInput** - Use regular Input component

  ### Component API Changes

  All components have been migrated to Chakra UI v3 APIs:
  - **Button & IconButton**: `colorScheme` → `colorPalette`, new two-dimensional variant system (solid/outline/soft/ghost × primary/secondary/danger/success/warning)
  - **Tag**: Enhanced with `colorPalette` prop and comprehensive variant support, replacing Chip functionality
  - **Accordion**: New composition pattern with AccordionPanel component
  - **Checkbox**: Updated to v3 composition API, `children` prop removed (use explicit label patterns instead)
  - **Radio**: Updated to v3 composition API
  - **Switch**: Updated to v3 composition API, `children` prop removed (use explicit label patterns instead)
  - **Slider**: Updated to v3 composition API with SliderControl and SliderThumbs components
  - **Tabs**: Updated to v3 composition API and context management
  - **Toast**: New v3 API with backward compatibility wrapper
  - **Tooltip**: Updated to v3 Popover-based implementation
  - **Modal**: Migrated to Dialog component (v3)
  - **Menu**: Updated to v3 composition pattern
  - **Select**: Updated styling for v3 compatibility
  - **PasswordInput**: Enhanced stories and v3 compatibility

  ### Removed Deprecated v2 Props

  All deprecated Chakra UI v2 props have been removed. TypeScript will now error for any usage of old prop names, forcing migration to v3 syntax:
  - **Button**: Removed `colorScheme`, `isLoading`, `isDisabled`, `leftIcon`, `rightIcon`
  - **IconButton**: Removed `colorScheme`, `isLoading`, `isDisabled`, `icon`
  - **Input**: Removed `isDisabled`, `isInvalid`, `isReadOnly`
  - **Checkbox**: Removed `isChecked`, `isDisabled`, `isInvalid`
  - **Switch**: Removed `isChecked`, `isDisabled`
  - **Textarea**: Removed `isDisabled`, `isInvalid`, `isReadOnly`
  - **Tooltip**: Removed `label`, `hasArrow`, `isDisabled`, `isOpen`
  - **Modal**: Removed `isOpen`, `onClose`
  - **Toast**: Removed `position`, `isClosable`
  - **Accordion**: Removed `allowToggle`, `allowMultiple`
  - **Tag**: Removed `TagColorScheme` type alias
  - **Slider**: Removed `onChange`, `focusThumbOnChange`; changed `value`/`defaultValue` types to `number[]` only

  ## New Features

  ### Chakra UI v3 Primitives

  Added `primitives.ts` for advanced composition patterns:

  ```tsx
  import {
    V3Checkbox,
    V3RadioGroup,
    V3Switch,
    V3Slider,
  } from '@mindlogic-ai/logician-ui';

  // Use raw Chakra v3 components for maximum flexibility
  <V3Checkbox.Root>
    <V3Checkbox.HiddenInput />
    <V3Checkbox.Control>
      <V3Checkbox.Indicator />
    </V3Checkbox.Control>
    <V3Checkbox.Label>Label</V3Checkbox.Label>
  </V3Checkbox.Root>;
  ```

  Available primitives: `V3Checkbox`, `V3RadioGroup`, `V3Switch`, `V3Slider`, `V3Field`, `V3PinInput`, `V3NumberInput`, `V3Dialog`, `V3Menu`, `V3Popover`, `V3Tooltip`, `V3Accordion`, `V3Collapsible`, `V3Tabs`, `V3Avatar`, `V3Badge`, `V3Card`, `V3Table`, `V3Tag`, `V3Progress`, `V3Breadcrumb`, `V3List`

  ### Golden Ratio Color System

  Complete redesign of the color palette using mathematically harmonious color relationships based on the golden ratio (φ ≈ 1.618).

  #### New Color Primitives
  - **Blue** (`blue.50` - `blue.900`): Primary brand color palette
  - **Rose** (`rose.50` - `rose.900`): Danger/error states (replaces `red`)
  - **Green** (`green.50` - `green.900`): Success states
  - **Violet** (`violet.50` - `violet.900`): Secondary/accent color (replaces `purple`)
  - **Gold** (`gold.50` - `gold.900`): Warning states (replaces `yellow`)
  - **Gray** (`gray.0` - `gray.1500`): Extended 16-shade slate-based gray scale with cool blue undertone

  #### Semantic Token Updates

  All semantic tokens now reference the new primitive palettes:
  - `primary.*` → Blue palette (#1751D0 main)
  - `secondary.*` → Violet palette (#9117D0 main)
  - `danger.*` → Rose palette (#D01721 main)
  - `success.*` → Green palette (#1AA612 main)
  - `warning.*` → Gold palette (#D0A117 main)

  Each semantic category includes `lightest` and `darker` variants:

  ```tsx
  primary.lightest; // #E8EEFB
  primary.darker; // #04102A
  ```

  #### Gray Scale Changes
  - Added `gray.0` (#FDFDFF) for pure background
  - All gray values updated with blue undertone
  - Default body text changed from `gray.1500` to `gray.1300` (#1E2433)

  #### WCAG Accessibility

  All semantic color combinations meet WCAG 2.1 AA standards (4.5:1 minimum contrast).

  #### Color Breaking Changes
  - Gray palette values have changed significantly (now slate-based with blue undertone)
  - `primary.light` now maps to `blue.200` (#7DA0E8) instead of `blue.300`
  - `primary.main` now maps to `blue.500` (#1751D0) instead of `blue.900`
  - Default body text color changed to `gray.1300` (#1E2433)
  - Button hover states updated to use new palette shades

  #### Legacy Aliases (Deprecated)

  For backwards compatibility:
  - `purple.*` → maps to `violet.*`
  - `red.*` → maps to `rose.*`
  - `yellow.*` → maps to `gold.*`

  ### Component Enhancements
  - **Button/IconButton**: New soft variant, two-dimensional variant system, updated hover states
  - **Tag**: Full variant system replacing Chip component
  - **Badge**: Enhanced with new color palette
  - **Banner**: Updated styles for new color system
  - **Typography**: All components updated with new color tokens
  - **Breadcrumb**: v3 composition pattern support
  - **PasswordInput**: New comprehensive stories

  ## Migration Guide

  ### Dependency Updates

  ```bash
  # Update package.json
  npm install @chakra-ui/react@^3.3.0

  # Remove old peer dependencies (no longer needed)
  npm uninstall @emotion/styled framer-motion
  ```

  ### Replacing Removed Components

  ```tsx
  // Alert: Use Chakra's native Alert
  import { Alert } from '@chakra-ui/react';

  // Chip: Use Tag component
  import { Tag } from '@mindlogic-ai/logician-ui';
  <Tag colorPalette="primary" variant="solid">
    Chip content
  </Tag>;

  // DataField: Use Field component
  import { V3Field } from '@mindlogic-ai/logician-ui';

  // GuideCue: Use Tooltip
  import { Tooltip } from '@mindlogic-ai/logician-ui';
  ```

  ### Component API Updates

  ```tsx
  // Button/IconButton: colorScheme → colorPalette
  <Button colorPalette="primary" variant="solid">Submit</Button>
  <IconButton colorPalette="danger" variant="outline" aria-label="Delete" />

  // Tag: New enhanced API
  <Tag colorPalette="success" variant="soft">Active</Tag>

  // Checkbox/Switch: children prop removed
  // Before: <Checkbox>Accept terms</Checkbox>
  // After: Use Chakra v3 primitives for labels
  import { V3Checkbox } from '@mindlogic-ai/logician-ui';
  <V3Checkbox.Root>
    <V3Checkbox.HiddenInput />
    <V3Checkbox.Control>
      <V3Checkbox.Indicator />
    </V3Checkbox.Control>
    <V3Checkbox.Label>Accept terms</V3Checkbox.Label>
  </V3Checkbox.Root>

  // Slider: New composition pattern
  <Slider defaultValue={[50]}>
    <SliderControl>
      <SliderTrack>
        <SliderFilledTrack />
      </SliderTrack>
      <SliderThumbs />
    </SliderControl>
  </Slider>
  ```

  ### Color Token Updates

  ```tsx
  // Update semantic token references
  color: 'primary.main'; // #1751D0 (was different in v2)
  color: 'danger.main'; // #D01721 (rose-based)
  color: 'gray.1300'; // #1E2433 (default text)
  bg: 'gray.0'; // #FDFDFF (pure background)
  ```

  ## Documentation
  - Component migration patterns: See updated Storybook stories
  - Color system: `src/theme/Palette.stories.tsx`
  - Theme documentation: `src/theme/claude.md`
  - Chakra v3 primitives: `src/primitives.ts`

- 11ea169: feat(Code)!: migrate Code component to Chakra UI v3's `CodeBlock` with its built-in Shiki formatter, replacing the `react-syntax-highlighter` implementation. The `Code` component keeps the `children`, `language`, `onCopy`, `hideHeader`, and `containerProps` props. Removes the `react-syntax-highlighter` and `@types/react-syntax-highlighter` dependencies and adds `shiki` (loaded on demand). The copy button is now rendered by `CodeBlock.CopyTrigger`; the user-supplied `onCopy` callback still fires with the copied text after the trigger copies to the clipboard.

  BREAKING: the raw/preview Markdown toggle that `Code` showed when `language === 'markdown'` has been removed. `Code` now always renders a syntax-highlighted block. Along with it, the `code_markdown_raw` and `code_markdown_preview` translation keys are removed.

- 61646cf: **Breaking: Checkbox, Switch, and Radio are now compound components**

  `Checkbox`, `Switch`, and `Radio` no longer render their internal controls automatically. You must now compose them explicitly using sub-components.

  **Checkbox**
  - `Checkbox` is now the root element (replaces `Checkbox.Root`)
  - `Checkbox.Control` renders the styled checkbox box
  - `Checkbox.Label` renders the label text

  **Switch**
  - `Switch` is now the root element
  - `Switch.Control` renders the styled toggle (includes thumb)
  - `Switch.Label` renders the label text

  **Radio**
  - `Radio` is now the root element (replaces the internal `RadioGroup.Item` wrapper)
  - `Radio.Indicator` renders the styled radio circle
  - `Radio.Text` renders the label text
  - `rootRef` and `inputProps` props removed

- 3a2a951: **Breaking: Menu refactored to compound component pattern**

  `Menu` is now the root element (wraps `ChakraMenu.Root`) with a `baseFontSize` prop (default `'14px'`). Menu content is automatically wrapped in `ScaledContext`. `MenuButton` is removed — use `Menu.Trigger asChild` instead.

  **Migration**

  ```tsx
  // Before
  <Menu.Root>
    <MenuButton as={Button}>Open</MenuButton>
    <MenuList><MenuItem value="x">Item</MenuItem></MenuList>
  </Menu.Root>

  // After
  <Menu>
    <Menu.Trigger asChild><Button>Open</Button></Menu.Trigger>
    <Menu.List><Menu.Item value="x">Item</Menu.Item></Menu.List>
  </Menu>
  ```

  Exposes: `Menu.Trigger`, `Menu.TriggerItem`, `Menu.ContextTrigger`, `Menu.List`, `Menu.Item`, `Menu.ItemGroup`, `Menu.ItemGroupLabel`, `Menu.ItemCommand`, `Menu.CheckboxItem`, `Menu.RadioItem`, `Menu.RadioItemGroup`, `Menu.Separator`, `Menu.Arrow`, `Menu.ArrowTip`

### Minor Changes

- 7e15535: Add `Collapsible` compound component (`Root`, `Trigger`, `Content`, `Indicator`) wrapping Chakra UI v3 Collapsible with Accordion-style defaults (bordered rounded container, bold trigger with chevron, padded content). Also fixes Avatar background, IconButton color precedence, Tooltip cloneElement removal, ModalFooter unused import, rollup CSS SSR injection, and removes unused `react-textarea-autosize` dependency.
- b180dcb: feat(Avatar): add Chakra v3 namespace pattern subcomponent exports

  Avatar now exposes subcomponents as namespace properties following the Chakra UI v3 pattern:
  - `Avatar.Root`
  - `Avatar.RootProvider`
  - `Avatar.Fallback`
  - `Avatar.Image`
  - `Avatar.Icon`
  - `Avatar.Group`
  - `Avatar.Context`

  fix(Popover): match arrow tip border color to content border color

  `Popover.Content` now renders with an explicit `1px gray.200` border and sets a `--popover-border-color` CSS variable. `Popover.ArrowTip` reads that variable so the arrow border stays in sync with the content border.

- c5eb2f7: Add `showLineNumbers` prop to `Code`. When enabled, the underlying Chakra `CodeBlock` renders a line-number gutter via its shiki adapter.
- e47db64: Color palette expansion, responsive typography, and component improvements

  ## Color Palette Expansion

  **New Color Levels:**
  - Added 25 shade to all primitive color palettes (blue, rose, green, violet, gold)
  - New lightest backgrounds: #F4F7FD (blue), #FDF5F5 (rose), #F4FDF4 (green), #FAF4FD (violet), #FDFBF4 (gold)

  **Semantic Token Changes (BREAKING):**
  - **NEW**: `lightest` → 25 shade (lightest backgrounds, ghost states)
  - **RENAMED**: Previous `lightest` → `extralight` (50 shade, extra-light backgrounds)
  - `lighter`, `light`, `main`, `dark`, `darker` remain unchanged

  **Migration Guide:**
  Replace all instances of `.lightest` with `.extralight`:

  ```tsx
  // Before
  <Badge bgColor="primary.lightest" />

  // After
  <Badge bgColor="primary.extralight" />
  ```

  Or use the new `lightest` for even lighter backgrounds:

  ```tsx
  <Badge bgColor="primary.lightest" /> // Now uses 25 shade
  ```

  **Component Updates:**
  - Badge, Chip, Tag: Updated to use `extralight`
  - Toast, Banner: Updated to use `extralight`
  - Button soft variant: Updated to use `extralight`

  ## Responsive Typography System

  **Typography Updates:**
  - Override Chakra v3 default textStyles (2xs-7xl) with responsive scaling
  - Mobile: base size, Desktop (md+): one size up for better readability
  - Update custom Logician textStyles (h1-h5, p, subtitle, subtext) with consistent scaling
  - Update Palette storybook to reflect actual theme values

  ## Modal Component API Changes (BREAKING)

  **API Changes:**
  - Remove auto-rendered `<ModalOverlay />` from Modal component
  - Remove Portal wrapper from ModalContent for simpler composition
  - Users must now explicitly add `<ModalOverlay />` when using Modal

  **Migration:**

  ```tsx
  // Before
  <Modal open={isOpen}>
    <ModalContent>...</ModalContent>
  </Modal>

  // After
  <Modal open={isOpen}>
    <ModalOverlay />
    <ModalContent>...</ModalContent>
  </Modal>
  ```

  ## Component Improvements

  **Bug Fixes:**
  - Button: Remove fontSize override for xs size (now handled by theme)
  - InfoSprinkle: Add optional chaining for iconButtonProps.size
  - Markdown: Reduce gap from 1.2em to 1em for better spacing
  - Pagination: Add whiteSpace="nowrap" to items per page label

  ## Documentation Updates
  - Updated theme/CLAUDE.md with new color tables and semantic token mappings
  - Updated all inline comments in colors.ts
  - Palette Storybook automatically displays new lightest shade

  ## WCAG Compliance

  All existing WCAG AA compliance maintained - no changes to `main`, `dark`, or `darker` mappings

- 4b689ee: feat(Code): bundle the Stata grammar

  Adds `stata` to `shikiAdapter`'s preloaded `langs`. Several consumers
  (notably FactChat / academic users) pass `language="stata"` to `<Code>`
  and were hitting `ShikiError: Language not found`. Surfaces in the
  Storybook language dropdown automatically via `BUNDLED_LANGUAGES`.

- a6a7811: feat(Code): bundle 11 additional Shiki language grammars

  Expand `shikiAdapter`'s preloaded `langs` from 17 to 28 by adding `c`, `csharp`, `dart`, `dockerfile`, `kotlin`, `lua`, `matlab`, `mermaid`, `r`, `ruby`, `toml`. Selected based on consumer Sentry signals (FactChat hit `ShikiError: Language not found` for `r`, `c`, `cpp`, `stata` between 2026-04-30 and 2026-05-07) and prevalence in academic / programming-student use cases.

  Bundle delta: ~376 KB raw / ~75 KB gzipped (+30% on the grammar bundle alone). Heavyweights deliberately excluded — `cpp` (464 KB), `swift` (104 KB), `php` (116 KB), `objective-c` (112 KB) — consumers can map these to syntactically-similar bundled grammars (e.g. `cpp → java`) for best-effort highlighting.

- e144f01: feat(Code): extract `shikiAdapter` into its own module and refine default surface
  - Move the inline `createShikiAdapter` call out of `Code.tsx` into `src/components/Code/shikiAdapter.ts`, so the adapter can be reused across code-rendering components (e.g. `CodeTabs`) and is easier to type and swap.
  - Type the adapter against `HighlighterGeneric<BundledLanguage, BundledTheme>` imported from `shiki` instead of `any, any`.
  - Simplify the default Code header: drop the `primary.light` bottom border, drop the `textStyle="xs"` title override, and drop the `borderRadius="none"` override on the root so the component respects the token default.
  - Switch the root `textStyle` default from `"p"` to `"Body"` and set `borderColor="gray.300"` so the component matches surrounding surfaces.
  - Show a `FaCheck` success indicator in the copy trigger when copying succeeds.

- de10bd4: feat: add consistent keyboard focus ring across interactive components

  Introduces a shared `focusRing` utility (`src/utils/focusRing.ts`) and applies the standard double-ring focus style (white inner + primary blue outer) to all keyboard-navigable components: Button, IconButton, Checkbox, Radio, Switch, SliderThumb, AccordionButton, MenuItem, BreadcrumbLink, and Chip.

  Focus ring now only shows on keyboard navigation (`_focusVisible`) rather than on mouse click (`_focus`), following the CSS `:focus-visible` standard used by GitHub, Radix, and Material Design.

- 63fa11b: Add FormIntegration component and improve Chakra UI v3 compatibility
  - Add new FormIntegration component with comprehensive documentation
  - Enhance LogicianProvider with Chakra UI v3 patterns and better theme integration
  - Update form components (Select, Input, Textarea) for v3 compatibility
  - Add comprehensive Storybook stories for Avatar, IconButton, and InfoSprinkle
  - Refine theme configuration and global styles for better consistency
  - Improve component exports in main index file

- 541a14b: Add `baseFontSize` prop to `InfoSprinkle` (default `14px`), matching `Popover`'s scaling behavior via `ScaledContext`. Optimize `ScaledContext` so token-to-em conversion is computed once per Chakra system via a module-level `WeakMap` cache (shared across all instances) and memoize the merged inline style. Move `Popover`'s runtime context (`PopoverContext`, `usePopoverContext`) out of `Popover.types.ts` into a dedicated `Popover.context.ts`. Fix `Code` to merge `meta` from `containerProps` and root props instead of overwriting it, and restore `ModalHeader`'s `borderTopRadius="l3"` default.
- a1d012f: feat: FormLabel RequiredIndicator, Select styles fix, Badge sizes, FileItem tooltips/download loading, Input bg, MonthPicker showClearButton rename
  - FormLabel: show Field.RequiredIndicator when FormControl has required prop (via Chakra v3 Field context)
  - Select: pass Logician-merged styles as base to consumer style callbacks (fixes Pagination border color)
  - Select: fix option flicker on mouse leave by removing isFocused from background condition
  - Badge: add size prop (sm/md/lg) with textStyle presets (subtext/subtitle)
  - FileItem: add tooltips on download/delete icons, add isDownloading prop with spinner
  - Input: set default background to white
  - MonthPicker: rename showResetButton to showClearButton

- 1656cbc: Add `Popover` compound component

  Wraps Chakra's Popover with a `baseFontSize` prop (default `'14px'`) passed via context to `Popover.Content`, which wraps its children in `ScaledContext`. `Positioner` is hidden inside `Popover.Content`.

  Exposes: `Popover.Anchor`, `Popover.Trigger`, `Popover.Content`, `Popover.Arrow`, `Popover.ArrowTip`, `Popover.CloseTrigger`, `Popover.Header`, `Popover.Body`, `Popover.Title`, `Popover.Description`, `Popover.Footer`.

- e45787d: feat(Modal): add `fullScreenOnMobile` prop and scope base font to 14px
  - Add `fullScreenOnMobile` prop to `Modal` (default: `true`). When true, the modal becomes fullscreen (100vw × 100dvh, no border-radius) on mobile viewports. When false, horizontal margin (`mx: 4`) is applied instead — suitable for confirm dialogs and small modals.
  - Wrap `ModalContent` children in `ScaledContext fontSize="14px"` so all modal typography and spacing scales to a 14px base without affecting the global font size.
  - Expose `useModalContext` hook for consuming `fullScreenOnMobile` in custom modal content components.

- 73d2e60: feat(Select): replace react-select with Chakra-based Select and Combobox

  The `Select` component is no longer a `react-select` wrapper. It is now a
  compound-component namespace built on Chakra v3's Select primitives and
  styled to match `Input` (border, hover, focus, invalid and disabled
  states share the same tokens). A matching `Combobox` namespace is added
  for searchable selects.

  Two convenience components cover the common single-select case:
  - `SelectField` — single-select dropdown (`options` / `value` / `onChange`)
  - `ComboboxField` — searchable single-select with text filtering

  ### Breaking change

  The previous `react-select` API is removed. Consumers of `<Select />`
  should migrate to `<SelectField />`:

  ```tsx
  // Before
  <Select options={options} value={selectedOption} onChange={handleChange} />

  // After
  <SelectField options={options} value={value} onChange={handleChange} />
  ```

  `value` / `onChange` now work with the option's `value` (`T`) directly
  rather than the whole option object. The `react-select`-specific props
  (`styles`, `isMulti`, `isSearchable`, `menuPlacement`, …) no longer
  exist — use the `Select` / `Combobox` namespaces for multi-select,
  grouped options and custom layouts.

  The `react-select` and `@tanstack/react-virtual` dependencies have been
  dropped.

- 9c8ef73: Add `ScaledContext` component

  Wraps a `Box` with a given `fontSize` and re-maps spacing/sizes tokens from `rem` to `em`, so all spacing inside scales proportionally with the local font size. Useful for embedding UI at different densities without duplicating theme tokens.

### Patch Changes

- 04b32cf: chore(Card): remove unused `.card-image` CSS hook

  The `.card-image` selector was a consumer-facing CSS hook intended to be
  applied to image children of `<Card>` for hover-scale and smooth-transition
  effects, but no consumers ended up adopting it. Removing the dead styles
  (and the now-unused `mergeCss` indirection in `Card.tsx`).

- 0641e41: feat(Checkbox): add inputRef prop to forward ref to the hidden input element
- f52deaa: fix(Code): render copy button as floating overlay when `hideHeader` is true

  Previously, setting `hideHeader` removed the entire header — including the copy
  button — even when `onCopy` was provided. The copy trigger now renders as a
  top-right overlay (`IconButton` ghost variant with a tooltip, matching the
  `CodeTabs` copy button) whenever the header is hidden but `onCopy` is set.
  Positioned at `top={2} right={3}` so the icon sits in the upper-right corner
  without overlapping the first line of code. Exposes `.ml-code-copy` className
  hook for consumer overrides.

- 1595e85: fix: override Chakra spacing scale with em units

  Numeric spacing tokens (p: 4, gap: 2, etc.) now resolve to em values
  instead of rem, so spacing cascades from the nearest ancestor font-size
  alongside text — enabling consistent contextual scaling.

- 5edf7a7: fix: switch theme textStyles font sizes from rem to em for contextual scaling

  em units inherit from the nearest ancestor font-size, enabling components inside
  containers like Popover to scale from a local base (e.g. 14px) rather than
  always deferring to the html root.

- e7627c9: fix: replace compounding em lineHeight on 6xl textStyle with unitless ratio

  `lineHeight: '5.75em'` resolved against the element's own font-size (60px),
  producing 345px instead of the intended 92px. Replaced with unitless `1.533`
  (92 ÷ 60) to preserve the original rendered output.

- cc60a0d: fix: remove borders from soft button variants; improve Toast close button contrast and description styling; fix ghost button text color to use gray.1200
- daebe15: fix(Card, Chip, Button, Checkbox): style consistency and runtime error fixes
  - Card: move `transition` into `css` prop to prevent Chakra v3 runtime error when `clickable` is combined with `_hover`; deep-merge `_hover` so user-passed hover styles don't clobber clickable hover styles
  - Chip: align neutral `solid`/`soft`/`outline` border colors with Tag (add missing `borderColor` on solid/soft, fix outline from `gray.700` → `gray.500`)
  - Button: add `transform: scale(0.97)` to all `_active` states; fix primary/secondary soft active color (`*.light` → `*.lighter` to match hover)
  - Checkbox: add `bgColor: gray.300` to `_disabled` state on root

- 867370b: fix(Card): hoist `.card-image` transition and merge consumer `css`
  - Move the `.card-image` transition onto the element itself so it animates on both enter and exit, not only while hovered
  - Replace the hardcoded `transition: '0.3s all'` string (which the Chakra v3 style walker can't traverse as a value inside `_hover`) with token-backed `transitionProperty`/`transitionDuration`/`transitionTimingFunction` on the root and style-object form on `.card-image`
  - Use `mergeCss` so consumer `css` composes with the library base styles instead of being overwritten by the trailing rest spread

- c4fb34e: fix(Checkbox): move disabled fill styling to CheckboxControl for correct visual targeting
- e144f01: fix(CodeTabs): stabilize panel width and split `CopyButton`
  - Stack all language panels inside a single CSS grid cell so the container sizes to the widest panel. Non-selected panels use `visibility: hidden` + `aria-hidden` so they still contribute to intrinsic width without being interactive or announced to assistive tech. This eliminates the width jitter that occurred when switching between tabs whose code samples have different maximum line lengths.
  - Extract `CopyButton` into its own module (`CodeTabs/CopyButton.tsx`) and drop the inner `TabPanels`/`TabPanel` wiring in favor of rendering `Code` panels directly.

- fe346a9: fix: preserve library `css` prop against consumer overwrite across components

  Several components defined a library `css` prop (typically CSS custom properties or nested selector blocks) but applied it BEFORE `{...rest}`, letting a consumer's `css` silently clobber it. Switched every site to destructure `css` from props and compose via `mergeCss(libraryCss, css)` applied AFTER `{...rest}`, so consumer styles merge with library styles instead of replacing them.

  Also replaces the hardcoded `css={{ transition: 'all 0.25s ease-in-out' }}` on `Button` with `transitionProperty`/`transitionDuration`/`transitionTimingFunction` props to avoid the Chakra v3 style walker choking on the shorthand transition string when combined with state pseudos.

  Components fixed:
  - Button: swap hardcoded transition string for token-backed transition props
  - Input, RadioGroup, SegmentedControl, Spinner, Tab, TabList, Tbody, Tooltip: merge consumer `css` with library `css` instead of letting `{...rest}` overwrite it

- 7f3d81d: fix: load Pretendard Variable and Inter fonts from CDN in LogicianProvider

  Previously no fonts were loaded by the library, causing browsers to fall back to system fonts (Arial/Helvetica) which rendered English text noticeably thicker than intended. LogicianProvider now automatically injects stylesheet links for Pretendard Variable (jsDelivr, dynamic subset) and Inter (Bunny Fonts) on mount. A `loadFonts` prop (default `true`) allows consumers to opt out if they manage fonts themselves. Also adds `-webkit-font-smoothing: antialiased` to global styles for consistent rendering across OS.

- dda5b3d: fix(MenuItem): remove narrowed onClick override, inherit correct type from ChakraMenuItemProps
- 272e59f: fix(ModalHeader): restore default textStyle="h4" on ModalHeader
- 1630c8e: fix(ModalHeader): remove hardcoded textStyle from ModalHeader to allow consumers to control typography
- 9a9c8e7: fix: PR #55 review feedback - Tabs v3 migration, createIcon optimization, SegmentedControl theme tokens, LogicianProvider Toaster removal
- 7ca7b1d: Fix RadialProgress useToken hooks rule violation
  - Resolve "Rendered fewer hooks" error by calling useToken at component top level instead of inside map callbacks

- e144f01: fix(RadialProgress): hide segments with zero value

  Previously, zero-value segments were still rendered at the minimum arc size (and still consumed gap budget), producing visible slivers for categories that should not appear at all. Zero-value segments are now filtered out before layout, so only segments with `value > 0` contribute to the visible count, the gap calculation, and the arc layout.

- a4ce2dc: Fix release workflow alternating alpha bump failure

  Remove `changeset pre exit` step from release workflow — it was committing `pre.json` with `mode: "exit"` back to dev, causing the next run's `pre enter alpha` to no-op and `changeset version` to exit pre-release instead of bumping alpha. Also resets `pre.json` to `mode: "pre"`.

- 69c85f5: Fix TagCloseButton missing cursor pointer on hover

  Fix Tag size prop type error by using TagRootProps instead of BoxProps

- 2eec3f8: Fix vertical Tab indicator: use Chakra-native left-side indicator; suppress horizontal \_after

  Vertical selected tab now shows a left-side 2px indicator using Chakra's built-in `--indicator-offset-x`, `--indicator-offset-y`, and `--indicator-thickness` CSS variables. Adds `_after: { content: 'none' }` to `verticalSelectedStyles` so the horizontal bottom-bar pseudo-element (from `_selected`) does not bleed through on vertical tabs.

- 070588f: Fix Icon color to use currentColor, add default color/colorPalette to IconButton, update global fontWeight to 500
- 5361a87: Set default icon color to `gray.600`
- 515d7ea: fix: improve locale type safety and fix date format issues
  - Add `SupportedLocale` union type derived from LOCALE_MAP keys, applied to LogicianProvider, useLocale, and all date helper functions
  - Export `useLocale`, `LocaleContext`, and `LocaleContextValue` from package entry point
  - Fix 2-digit year format (yy → yyyy) in getDefaultFullDateFormat
  - Fix RangeDatePicker showing raw format string as end-date placeholder

- d971f4c: feat(Modal): bake in Dialog.Backdrop overlay by default

  Modal now renders the backdrop overlay internally, matching the Chakra v2 behavior where the overlay was included automatically. Users no longer need to render `<ModalOverlay />` manually inside `<Modal>`.

- aa5e009: Various component fixes
  - SegmentedControl: fix sizing, layout shift on selection, and font size scaling with size prop
  - FileInput: use Text instead of Subtext for upload label
  - MenuItem: apply danger.lightest hover background for danger variant
  - ModalCloseButton: simplify using IconButton

- 14528d9: style(Select, Textarea): align default look with Input

  The `Select` and `Textarea` components now mirror `Input` so the three
  form controls feel like one set. Concretely:

  ### Select
  - `borderColor` `gray.400` (was `gray.300`)
  - `_hover` border `primary.lighter` (was `gray.400`)
  - `_focus` border `primary.main` + 1px `outline` of the same color
    (matches Chakra v3 `Input` recipe's `focusVisibleRing: "inside"`,
    so the focused control reads as roughly 2px thick — was just 1px
    border with no outline)
  - `_invalid` border `danger.main` — unchanged
  - font size `1em` (was hardcoded `14px`) so it inherits the same
    responsive size as Chakra v3's `Input` `md` recipe
  - font weight `500` (was `600`)
  - selected value color `gray.1300` (was `gray.1200`) — matches the body
    text color used by `Input`
  - left padding `12px` (was `4px`) — matches Chakra v3 `Input` `md`
  - disabled state: `bg gray.50`, `color gray.1000`, `fontWeight 600`,
    `cursor not-allowed` — matches `Input`'s `_disabled`

  ### Textarea
  - `_hover` border `primary.lighter` (was `gray.600`)
  - `bg white` so the field doesn't pick up surrounding colors
  - focus ring color forced to `primary.main` (was `gray.400`). Chakra v3
    `Input` outline recipe sets `focusRingColor: var(--focus-color)`, but
    the matching `Textarea` recipe omits it — so the focus outline
    defaulted to `colorPalette.focusRing` (gray.400). The component now
    declares `focusRingColor` and the `--focus-color`/`--error-color`
    css variables exactly the way `Input.tsx` does.
  - `_readOnly`: `bg gray.50`, `color gray.600`, `borderColor gray.200`,
    `cursor not-allowed` — matches `Input`'s `_readOnly`
  - `_disabled`: `bg gray.50`, `color gray.1000`, `fontWeight semibold`,
    `cursor not-allowed` — matches `Input`'s `_disabled`

  `Input` itself is unchanged. No public API breaks; the `Select`
  `styles` callback contract is preserved and consumer overrides keep
  working as before. Size variants (`sm` / `lg` / `xl`) are out of scope
  for this change — Select still renders at the Chakra `Input` `md`
  geometry; a dedicated size-progression pass will follow in a separate
  PR.

- 676b42e: fix: DatePicker 스타일 수정

## 3.0.0-alpha.36

### Minor Changes

- 57c14b9: feat: dark mode — semantic token layer, color-mode runtime, and full component adoption

  Adds first-class light/dark support to the design system.

  **Semantic tokens (`semanticTokens.colors`)**
  - New neutral tokens with `_dark`, mapped onto the existing `gray.0–1500` scale:
    `bg.{canvas,surface,subtle,muted,inverse}`, `fg.{default,muted,subtle,inverse}`,
    `border.{default,subtle,strong}`. Consume with zero app setup:
    `color="fg.default"`, `bg="bg.surface"`, `borderColor="border.default"`.
  - `_dark` variants added to the five brand semantics
    (`primary/secondary/danger/success/warning`); interactive/text steps lighten
    ~2 stops for AA on dark surfaces (`secondary.main` lifts to `violet.200` so
    secondary text/outline clears AA on the dark canvas).
  - Exported `SemanticColorToken` union (dotted-path names) for codemods/reviewers.

  **Color-mode runtime**
  - `LogicianProvider` now mounts a color-mode provider by default (backed by
    `next-themes`, added as a dependency). New props: `defaultColorMode`,
    `forcedColorMode` (for staged/force-light rollouts), `enableColorMode`.
  - New exports: `ColorModeProvider`, `useColorMode`, `useColorModeValue`,
    `ColorModeToggle`, and the `ColorMode` type.

  **Switch contract**
  - Strategy: class (`.dark` on `<html>`, the Chakra v3 default `_dark` selector).
  - Storage key: `logician-color-mode`. `system` resolution enabled.
    `disableTransitionOnChange` on. Logician owns `color-scheme` via
    `enableColorScheme` — consumers should not also write it; add
    `suppressHydrationWarning` to `<html>`.

  **Component dark-mode adoption**

  Every component now flips through the semantic tokens — verified by rendering all
  64 component stories in both modes.
  - _Surfaces & overlays_: Card, Input, Textarea, Select/Combobox, Section/Page
    loaders, Table, RadialProgress, ErrorFallback card, SegmentedControl track,
    RangeDatePicker popover; overlays (Menu/Modal/Popover/Toast) realign onto the
    slate scale via a `bg.panel` `_dark` override. The Menu uses a dark drop
    shadow in dark mode (was a near-white glow).
  - _Text & icons_: foreground colors migrated to `fg.*` across Typography
    (Text/Subtitle/Subtext/H3), Button/Chip/Tag/Badge neutral variants, FormLabel,
    MaxLengthIndicator, Table head/body, IconButton, Tabs, SegmentedControl,
    FileItem, FileList, MonthPicker, Code, CodeTabs, SeeMoreButton, ErrorFallback,
    DatePickers, Markdown/MDXEditor content, and Menu items.
  - _Borders & dividers_: migrated to `border.*` across FileInput, Popover
    (content + arrow), TabList, Avatar, MenuList, ModalFooter, FileList, FileItem,
    Collapsible, TableContainer, SeeMoreButton, SliderThumb, Checkbox.
  - _Neutral soft fills_ (Button/Chip/Tag) flip their surface + border instead of
    leaving light-on-light text on dark.
  - _LineGraph_ feeds recharts CSS-var strings (`var(--chakra-colors-*)`) for axis
    labels and grid, since recharts does not resolve Chakra tokens.

  **Contrast / accessibility (also affects light mode)**

  A WCAG pass on the dark-mode pairs drove a few brand adjustments that, by
  design, also apply in light:
  - Solid `Button`/`IconButton`/`Chip`/`Tag` fills are pinned to their saturated
    primitive steps so they are mode-invariant (they no longer lighten to the
    bright `*.300` step in dark, which had dropped white-on-fill contrast to
    ~1.8–4.5:1). White labels keep their light-mode contrast in both modes.
  - Solid **warning** uses a dark label (`gold.900`) in both light and dark —
    white-on-gold was 2.39:1 (failing AA in _both_ modes); it is now 6.7:1.
  - Checkbox unchecked-border and disabled-fill tuned to flip and clear the 3:1
    non-text-contrast bar on dark.

  **Light-mode safety**
  - Additive only: no primitive (`gray.0–1500`, brand palettes) or existing
    semantic token was renamed or removed.
  - Light rendering is preserved except for small, deliberate changes:
    - solid **warning** buttons/chips/tags now use a dark label instead of white
      (the AA fix above);
    - a handful of text/border values shift by ~1 tonal step where no exact
      semantic token matched the previous primitive.
  - `globalCss` gains a `.dark` body-variable block (no effect in light) and the
    body text color references `fg.default` (resolves to the same `gray.1300` in
    light).

## 3.0.0-alpha.35

### Minor Changes

- 73d2e60: feat(Select): replace react-select with Chakra-based Select and Combobox

  The `Select` component is no longer a `react-select` wrapper. It is now a
  compound-component namespace built on Chakra v3's Select primitives and
  styled to match `Input` (border, hover, focus, invalid and disabled
  states share the same tokens). A matching `Combobox` namespace is added
  for searchable selects.

  Two convenience components cover the common single-select case:
  - `SelectField` — single-select dropdown (`options` / `value` / `onChange`)
  - `ComboboxField` — searchable single-select with text filtering

  ### Breaking change

  The previous `react-select` API is removed. Consumers of `<Select />`
  should migrate to `<SelectField />`:

  ```tsx
  // Before
  <Select options={options} value={selectedOption} onChange={handleChange} />

  // After
  <SelectField options={options} value={value} onChange={handleChange} />
  ```

  `value` / `onChange` now work with the option's `value` (`T`) directly
  rather than the whole option object. The `react-select`-specific props
  (`styles`, `isMulti`, `isSearchable`, `menuPlacement`, …) no longer
  exist — use the `Select` / `Combobox` namespaces for multi-select,
  grouped options and custom layouts.

  The `react-select` and `@tanstack/react-virtual` dependencies have been
  dropped.

## 3.0.0-alpha.34

### Patch Changes

- 14528d9: style(Select, Textarea): align default look with Input

  The `Select` and `Textarea` components now mirror `Input` so the three
  form controls feel like one set. Concretely:

  ### Select
  - `borderColor` `gray.400` (was `gray.300`)
  - `_hover` border `primary.lighter` (was `gray.400`)
  - `_focus` border `primary.main` + 1px `outline` of the same color
    (matches Chakra v3 `Input` recipe's `focusVisibleRing: "inside"`,
    so the focused control reads as roughly 2px thick — was just 1px
    border with no outline)
  - `_invalid` border `danger.main` — unchanged
  - font size `1em` (was hardcoded `14px`) so it inherits the same
    responsive size as Chakra v3's `Input` `md` recipe
  - font weight `500` (was `600`)
  - selected value color `gray.1300` (was `gray.1200`) — matches the body
    text color used by `Input`
  - left padding `12px` (was `4px`) — matches Chakra v3 `Input` `md`
  - disabled state: `bg gray.50`, `color gray.1000`, `fontWeight 600`,
    `cursor not-allowed` — matches `Input`'s `_disabled`

  ### Textarea
  - `_hover` border `primary.lighter` (was `gray.600`)
  - `bg white` so the field doesn't pick up surrounding colors
  - focus ring color forced to `primary.main` (was `gray.400`). Chakra v3
    `Input` outline recipe sets `focusRingColor: var(--focus-color)`, but
    the matching `Textarea` recipe omits it — so the focus outline
    defaulted to `colorPalette.focusRing` (gray.400). The component now
    declares `focusRingColor` and the `--focus-color`/`--error-color`
    css variables exactly the way `Input.tsx` does.
  - `_readOnly`: `bg gray.50`, `color gray.600`, `borderColor gray.200`,
    `cursor not-allowed` — matches `Input`'s `_readOnly`
  - `_disabled`: `bg gray.50`, `color gray.1000`, `fontWeight semibold`,
    `cursor not-allowed` — matches `Input`'s `_disabled`

  `Input` itself is unchanged. No public API breaks; the `Select`
  `styles` callback contract is preserved and consumer overrides keep
  working as before. Size variants (`sm` / `lg` / `xl`) are out of scope
  for this change — Select still renders at the Chakra `Input` `md`
  geometry; a dedicated size-progression pass will follow in a separate
  PR.

## 3.0.0-alpha.33

### Minor Changes

- 4b689ee: feat(Code): bundle the Stata grammar

  Adds `stata` to `shikiAdapter`'s preloaded `langs`. Several consumers
  (notably FactChat / academic users) pass `language="stata"` to `<Code>`
  and were hitting `ShikiError: Language not found`. Surfaces in the
  Storybook language dropdown automatically via `BUNDLED_LANGUAGES`.

## 3.0.0-alpha.32

### Patch Changes

- 04b32cf: chore(Card): remove unused `.card-image` CSS hook

  The `.card-image` selector was a consumer-facing CSS hook intended to be
  applied to image children of `<Card>` for hover-scale and smooth-transition
  effects, but no consumers ended up adopting it. Removing the dead styles
  (and the now-unused `mergeCss` indirection in `Card.tsx`).

- f52deaa: fix(Code): render copy button as floating overlay when `hideHeader` is true

  Previously, setting `hideHeader` removed the entire header — including the copy
  button — even when `onCopy` was provided. The copy trigger now renders as a
  top-right overlay (`IconButton` ghost variant with a tooltip, matching the
  `CodeTabs` copy button) whenever the header is hidden but `onCopy` is set.
  Positioned at `top={2} right={3}` so the icon sits in the upper-right corner
  without overlapping the first line of code. Exposes `.ml-code-copy` className
  hook for consumer overrides.

## 3.0.0-alpha.31

### Minor Changes

- a6a7811: feat(Code): bundle 11 additional Shiki language grammars

  Expand `shikiAdapter`'s preloaded `langs` from 17 to 28 by adding `c`, `csharp`, `dart`, `dockerfile`, `kotlin`, `lua`, `matlab`, `mermaid`, `r`, `ruby`, `toml`. Selected based on consumer Sentry signals (FactChat hit `ShikiError: Language not found` for `r`, `c`, `cpp`, `stata` between 2026-04-30 and 2026-05-07) and prevalence in academic / programming-student use cases.

  Bundle delta: ~376 KB raw / ~75 KB gzipped (+30% on the grammar bundle alone). Heavyweights deliberately excluded — `cpp` (464 KB), `swift` (104 KB), `php` (116 KB), `objective-c` (112 KB) — consumers can map these to syntactically-similar bundled grammars (e.g. `cpp → java`) for best-effort highlighting.

## 3.0.0-alpha.30

### Patch Changes

- 676b42e: fix: DatePicker 스타일 수정

## 3.0.0-alpha.29

### Minor Changes

- 541a14b: Add `baseFontSize` prop to `InfoSprinkle` (default `14px`), matching `Popover`'s scaling behavior via `ScaledContext`. Optimize `ScaledContext` so token-to-em conversion is computed once per Chakra system via a module-level `WeakMap` cache (shared across all instances) and memoize the merged inline style. Move `Popover`'s runtime context (`PopoverContext`, `usePopoverContext`) out of `Popover.types.ts` into a dedicated `Popover.context.ts`. Fix `Code` to merge `meta` from `containerProps` and root props instead of overwriting it, and restore `ModalHeader`'s `borderTopRadius="l3"` default.

## 3.0.0-alpha.28

### Minor Changes

- c5eb2f7: Add `showLineNumbers` prop to `Code`. When enabled, the underlying Chakra `CodeBlock` renders a line-number gutter via its shiki adapter.

## 3.0.0-alpha.27

### Minor Changes

- e144f01: feat(Code): extract `shikiAdapter` into its own module and refine default surface
  - Move the inline `createShikiAdapter` call out of `Code.tsx` into `src/components/Code/shikiAdapter.ts`, so the adapter can be reused across code-rendering components (e.g. `CodeTabs`) and is easier to type and swap.
  - Type the adapter against `HighlighterGeneric<BundledLanguage, BundledTheme>` imported from `shiki` instead of `any, any`.
  - Simplify the default Code header: drop the `primary.light` bottom border, drop the `textStyle="xs"` title override, and drop the `borderRadius="none"` override on the root so the component respects the token default.
  - Switch the root `textStyle` default from `"p"` to `"Body"` and set `borderColor="gray.300"` so the component matches surrounding surfaces.
  - Show a `FaCheck` success indicator in the copy trigger when copying succeeds.

- e45787d: feat(Modal): add `fullScreenOnMobile` prop and scope base font to 14px
  - Add `fullScreenOnMobile` prop to `Modal` (default: `true`). When true, the modal becomes fullscreen (100vw × 100dvh, no border-radius) on mobile viewports. When false, horizontal margin (`mx: 4`) is applied instead — suitable for confirm dialogs and small modals.
  - Wrap `ModalContent` children in `ScaledContext fontSize="14px"` so all modal typography and spacing scales to a 14px base without affecting the global font size.
  - Expose `useModalContext` hook for consuming `fullScreenOnMobile` in custom modal content components.

### Patch Changes

- 867370b: fix(Card): hoist `.card-image` transition and merge consumer `css`
  - Move the `.card-image` transition onto the element itself so it animates on both enter and exit, not only while hovered
  - Replace the hardcoded `transition: '0.3s all'` string (which the Chakra v3 style walker can't traverse as a value inside `_hover`) with token-backed `transitionProperty`/`transitionDuration`/`transitionTimingFunction` on the root and style-object form on `.card-image`
  - Use `mergeCss` so consumer `css` composes with the library base styles instead of being overwritten by the trailing rest spread

- e144f01: fix(CodeTabs): stabilize panel width and split `CopyButton`
  - Stack all language panels inside a single CSS grid cell so the container sizes to the widest panel. Non-selected panels use `visibility: hidden` + `aria-hidden` so they still contribute to intrinsic width without being interactive or announced to assistive tech. This eliminates the width jitter that occurred when switching between tabs whose code samples have different maximum line lengths.
  - Extract `CopyButton` into its own module (`CodeTabs/CopyButton.tsx`) and drop the inner `TabPanels`/`TabPanel` wiring in favor of rendering `Code` panels directly.

- fe346a9: fix: preserve library `css` prop against consumer overwrite across components

  Several components defined a library `css` prop (typically CSS custom properties or nested selector blocks) but applied it BEFORE `{...rest}`, letting a consumer's `css` silently clobber it. Switched every site to destructure `css` from props and compose via `mergeCss(libraryCss, css)` applied AFTER `{...rest}`, so consumer styles merge with library styles instead of replacing them.

  Also replaces the hardcoded `css={{ transition: 'all 0.25s ease-in-out' }}` on `Button` with `transitionProperty`/`transitionDuration`/`transitionTimingFunction` props to avoid the Chakra v3 style walker choking on the shorthand transition string when combined with state pseudos.

  Components fixed:
  - Button: swap hardcoded transition string for token-backed transition props
  - Input, RadioGroup, SegmentedControl, Spinner, Tab, TabList, Tbody, Tooltip: merge consumer `css` with library `css` instead of letting `{...rest}` overwrite it

- e144f01: fix(RadialProgress): hide segments with zero value

  Previously, zero-value segments were still rendered at the minimum arc size (and still consumed gap budget), producing visible slivers for categories that should not appear at all. Zero-value segments are now filtered out before layout, so only segments with `value > 0` contribute to the visible count, the gap calculation, and the arc layout.

## 3.0.0-alpha.26

### Major Changes

- 11ea169: feat(Code)!: migrate Code component to Chakra UI v3's `CodeBlock` with its built-in Shiki formatter, replacing the `react-syntax-highlighter` implementation. The `Code` component keeps the `children`, `language`, `onCopy`, `hideHeader`, and `containerProps` props. Removes the `react-syntax-highlighter` and `@types/react-syntax-highlighter` dependencies and adds `shiki` (loaded on demand). The copy button is now rendered by `CodeBlock.CopyTrigger`; the user-supplied `onCopy` callback still fires with the copied text after the trigger copies to the clipboard.

  BREAKING: the raw/preview Markdown toggle that `Code` showed when `language === 'markdown'` has been removed. `Code` now always renders a syntax-highlighted block. Along with it, the `code_markdown_raw` and `code_markdown_preview` translation keys are removed.

## 3.0.0-alpha.25

### Patch Changes

- dda5b3d: fix(MenuItem): remove narrowed onClick override, inherit correct type from ChakraMenuItemProps

## 3.0.0-alpha.24

### Patch Changes

- 272e59f: fix(ModalHeader): restore default textStyle="h4" on ModalHeader

## 3.0.0-alpha.23

### Patch Changes

- 1630c8e: fix(ModalHeader): remove hardcoded textStyle from ModalHeader to allow consumers to control typography

## 3.0.0-alpha.22

### Patch Changes

- 0641e41: feat(Checkbox): add inputRef prop to forward ref to the hidden input element
- c4fb34e: fix(Checkbox): move disabled fill styling to CheckboxControl for correct visual targeting

## 3.0.0-alpha.21

### Minor Changes

- b180dcb: feat(Avatar): add Chakra v3 namespace pattern subcomponent exports

  Avatar now exposes subcomponents as namespace properties following the Chakra UI v3 pattern:
  - `Avatar.Root`
  - `Avatar.RootProvider`
  - `Avatar.Fallback`
  - `Avatar.Image`
  - `Avatar.Icon`
  - `Avatar.Group`
  - `Avatar.Context`

  fix(Popover): match arrow tip border color to content border color

  `Popover.Content` now renders with an explicit `1px gray.200` border and sets a `--popover-border-color` CSS variable. `Popover.ArrowTip` reads that variable so the arrow border stays in sync with the content border.

### Patch Changes

- daebe15: fix(Card, Chip, Button, Checkbox): style consistency and runtime error fixes
  - Card: move `transition` into `css` prop to prevent Chakra v3 runtime error when `clickable` is combined with `_hover`; deep-merge `_hover` so user-passed hover styles don't clobber clickable hover styles
  - Chip: align neutral `solid`/`soft`/`outline` border colors with Tag (add missing `borderColor` on solid/soft, fix outline from `gray.700` → `gray.500`)
  - Button: add `transform: scale(0.97)` to all `_active` states; fix primary/secondary soft active color (`*.light` → `*.lighter` to match hover)
  - Checkbox: add `bgColor: gray.300` to `_disabled` state on root

## 3.0.0-alpha.20

### Patch Changes

- a4ce2dc: Fix release workflow alternating alpha bump failure

  Remove `changeset pre exit` step from release workflow — it was committing `pre.json` with `mode: "exit"` back to dev, causing the next run's `pre enter alpha` to no-op and `changeset version` to exit pre-release instead of bumping alpha. Also resets `pre.json` to `mode: "pre"`.

## 3.0.0-alpha.19

### Major Changes

- 3a2a951: **Breaking: Menu refactored to compound component pattern**

  `Menu` is now the root element (wraps `ChakraMenu.Root`) with a `baseFontSize` prop (default `'14px'`). Menu content is automatically wrapped in `ScaledContext`. `MenuButton` is removed — use `Menu.Trigger asChild` instead.

  **Migration**

  ```tsx
  // Before
  <Menu.Root>
    <MenuButton as={Button}>Open</MenuButton>
    <MenuList><MenuItem value="x">Item</MenuItem></MenuList>
  </Menu.Root>

  // After
  <Menu>
    <Menu.Trigger asChild><Button>Open</Button></Menu.Trigger>
    <Menu.List><Menu.Item value="x">Item</Menu.Item></Menu.List>
  </Menu>
  ```

  Exposes: `Menu.Trigger`, `Menu.TriggerItem`, `Menu.ContextTrigger`, `Menu.List`, `Menu.Item`, `Menu.ItemGroup`, `Menu.ItemGroupLabel`, `Menu.ItemCommand`, `Menu.CheckboxItem`, `Menu.RadioItem`, `Menu.RadioItemGroup`, `Menu.Separator`, `Menu.Arrow`, `Menu.ArrowTip`

## 3.0.0-alpha.18

### Minor Changes

- 1656cbc: Add `Popover` compound component

  Wraps Chakra's Popover with a `baseFontSize` prop (default `'14px'`) passed via context to `Popover.Content`, which wraps its children in `ScaledContext`. `Positioner` is hidden inside `Popover.Content`.

  Exposes: `Popover.Anchor`, `Popover.Trigger`, `Popover.Content`, `Popover.Arrow`, `Popover.ArrowTip`, `Popover.CloseTrigger`, `Popover.Header`, `Popover.Body`, `Popover.Title`, `Popover.Description`, `Popover.Footer`.

## 3.0.0-alpha.17

### Minor Changes

- 9c8ef73: Add `ScaledContext` component

  Wraps a `Box` with a given `fontSize` and re-maps spacing/sizes tokens from `rem` to `em`, so all spacing inside scales proportionally with the local font size. Useful for embedding UI at different densities without duplicating theme tokens.

## 3.0.0-alpha.16

### Patch Changes

- 515d7ea: fix: improve locale type safety and fix date format issues
  - Add `SupportedLocale` union type derived from LOCALE_MAP keys, applied to LogicianProvider, useLocale, and all date helper functions
  - Export `useLocale`, `LocaleContext`, and `LocaleContextValue` from package entry point
  - Fix 2-digit year format (yy → yyyy) in getDefaultFullDateFormat
  - Fix RangeDatePicker showing raw format string as end-date placeholder

## 3.0.0-alpha.15

### Major Changes

- 61646cf: **Breaking: Checkbox, Switch, and Radio are now compound components**

  `Checkbox`, `Switch`, and `Radio` no longer render their internal controls automatically. You must now compose them explicitly using sub-components.

  **Checkbox**
  - `Checkbox` is now the root element (replaces `Checkbox.Root`)
  - `Checkbox.Control` renders the styled checkbox box
  - `Checkbox.Label` renders the label text

  **Switch**
  - `Switch` is now the root element
  - `Switch.Control` renders the styled toggle (includes thumb)
  - `Switch.Label` renders the label text

  **Radio**
  - `Radio` is now the root element (replaces the internal `RadioGroup.Item` wrapper)
  - `Radio.Indicator` renders the styled radio circle
  - `Radio.Text` renders the label text
  - `rootRef` and `inputProps` props removed

## 3.0.0-alpha.14

### Patch Changes

- 2eec3f8: Fix vertical Tabs missing selected indicator and bottom border bleed

  Vertical selected tab now shows a right-side 2px primary indicator (matching horizontal's bottom indicator). TabList no longer renders a bottom border in vertical orientation.

## 3.0.0-alpha.13

### Minor Changes

- de10bd4: feat: add consistent keyboard focus ring across interactive components

  Introduces a shared `focusRing` utility (`src/utils/focusRing.ts`) and applies the standard double-ring focus style (white inner + primary blue outer) to all keyboard-navigable components: Button, IconButton, Checkbox, Radio, Switch, SliderThumb, AccordionButton, MenuItem, BreadcrumbLink, and Chip.

  Focus ring now only shows on keyboard navigation (`_focusVisible`) rather than on mouse click (`_focus`), following the CSS `:focus-visible` standard used by GitHub, Radix, and Material Design.

### Patch Changes

- 7f3d81d: fix: load Pretendard Variable and Inter fonts from CDN in LogicianProvider

  Previously no fonts were loaded by the library, causing browsers to fall back to system fonts (Arial/Helvetica) which rendered English text noticeably thicker than intended. LogicianProvider now automatically injects stylesheet links for Pretendard Variable (jsDelivr, dynamic subset) and Inter (Bunny Fonts) on mount. A `loadFonts` prop (default `true`) allows consumers to opt out if they manage fonts themselves. Also adds `-webkit-font-smoothing: antialiased` to global styles for consistent rendering across OS.

## 3.0.0-alpha.12

### Patch Changes

- 1595e85: fix: override Chakra spacing scale with em units

  Numeric spacing tokens (p: 4, gap: 2, etc.) now resolve to em values
  instead of rem, so spacing cascades from the nearest ancestor font-size
  alongside text — enabling consistent contextual scaling.

- 5edf7a7: fix: switch theme textStyles font sizes from rem to em for contextual scaling

  em units inherit from the nearest ancestor font-size, enabling components inside
  containers like Popover to scale from a local base (e.g. 14px) rather than
  always deferring to the html root.

- e7627c9: fix: replace compounding em lineHeight on 6xl textStyle with unitless ratio

  `lineHeight: '5.75em'` resolved against the element's own font-size (60px),
  producing 345px instead of the intended 92px. Replaced with unitless `1.533`
  (92 ÷ 60) to preserve the original rendered output.

## 3.0.0-alpha.11

### Minor Changes

- a1d012f: feat: FormLabel RequiredIndicator, Select styles fix, Badge sizes, FileItem tooltips/download loading, Input bg, MonthPicker showClearButton rename
  - FormLabel: show Field.RequiredIndicator when FormControl has required prop (via Chakra v3 Field context)
  - Select: pass Logician-merged styles as base to consumer style callbacks (fixes Pagination border color)
  - Select: fix option flicker on mouse leave by removing isFocused from background condition
  - Badge: add size prop (sm/md/lg) with textStyle presets (subtext/subtitle)
  - FileItem: add tooltips on download/delete icons, add isDownloading prop with spinner
  - Input: set default background to white
  - MonthPicker: rename showResetButton to showClearButton

## 3.0.0-alpha.10

### Patch Changes

- cc60a0d: fix: remove borders from soft button variants; improve Toast close button contrast and description styling

## 3.0.0-alpha.9

### Patch Changes

- aa5e009: Various component fixes
  - SegmentedControl: fix sizing, layout shift on selection, and font size scaling with size prop
  - FileInput: use Text instead of Subtext for upload label
  - MenuItem: apply danger.lightest hover background for danger variant
  - ModalCloseButton: simplify using IconButton

## 3.0.0-alpha.8

### Minor Changes

- 7e15535: Add `Collapsible` compound component (`Root`, `Trigger`, `Content`, `Indicator`) wrapping Chakra UI v3 Collapsible with Accordion-style defaults (bordered rounded container, bold trigger with chevron, padded content). Also fixes Avatar background, IconButton color precedence, Tooltip cloneElement removal, ModalFooter unused import, rollup CSS SSR injection, and removes unused `react-textarea-autosize` dependency.

### Patch Changes

- 69c85f5: Fix TagCloseButton missing cursor pointer on hover

  Fix Tag size prop type error by using TagRootProps instead of BoxProps

## 3.0.0-alpha.7

### Patch Changes

- d971f4c: feat(Modal): bake in Dialog.Backdrop overlay by default

  Modal now renders the backdrop overlay internally, matching the Chakra v2 behavior where the overlay was included automatically. Users no longer need to render `<ModalOverlay />` manually inside `<Modal>`.

## 3.0.0-alpha.6

### Patch Changes

- 7ca7b1d: Fix RadialProgress useToken hooks rule violation
  - Resolve "Rendered fewer hooks" error by calling useToken at component top level instead of inside map callbacks

## 3.0.0-alpha.5

### Patch Changes

- 070588f: Fix Icon color to use currentColor, add default color/colorPalette to IconButton, update global fontWeight to 500

## 3.0.0-alpha.4

### Patch Changes

- 5361a87: Set default icon color to `gray.600`

## 3.0.0-alpha.3

### Patch Changes

- 9a9c8e7: fix: PR #55 review feedback - Tabs v3 migration, createIcon optimization, SegmentedControl theme tokens, LogicianProvider Toaster removal

## 3.0.0-alpha.2

### Minor Changes

- e47db64: Color palette expansion, responsive typography, and component improvements

  ## Color Palette Expansion

  **New Color Levels:**
  - Added 25 shade to all primitive color palettes (blue, rose, green, violet, gold)
  - New lightest backgrounds: #F4F7FD (blue), #FDF5F5 (rose), #F4FDF4 (green), #FAF4FD (violet), #FDFBF4 (gold)

  **Semantic Token Changes (BREAKING):**
  - **NEW**: `lightest` → 25 shade (lightest backgrounds, ghost states)
  - **RENAMED**: Previous `lightest` → `extralight` (50 shade, extra-light backgrounds)
  - `lighter`, `light`, `main`, `dark`, `darker` remain unchanged

  **Migration Guide:**
  Replace all instances of `.lightest` with `.extralight`:

  ```tsx
  // Before
  <Badge bgColor="primary.lightest" />

  // After
  <Badge bgColor="primary.extralight" />
  ```

  Or use the new `lightest` for even lighter backgrounds:

  ```tsx
  <Badge bgColor="primary.lightest" /> // Now uses 25 shade
  ```

  **Component Updates:**
  - Badge, Chip, Tag: Updated to use `extralight`
  - Toast, Banner: Updated to use `extralight`
  - Button soft variant: Updated to use `extralight`

  ## Responsive Typography System

  **Typography Updates:**
  - Override Chakra v3 default textStyles (2xs-7xl) with responsive scaling
  - Mobile: base size, Desktop (md+): one size up for better readability
  - Update custom Logician textStyles (h1-h5, p, subtitle, subtext) with consistent scaling
  - Update Palette storybook to reflect actual theme values

  ## Modal Component API Changes (BREAKING)

  **API Changes:**
  - Remove auto-rendered `<ModalOverlay />` from Modal component
  - Remove Portal wrapper from ModalContent for simpler composition
  - Users must now explicitly add `<ModalOverlay />` when using Modal

  **Migration:**

  ```tsx
  // Before
  <Modal open={isOpen}>
    <ModalContent>...</ModalContent>
  </Modal>

  // After
  <Modal open={isOpen}>
    <ModalOverlay />
    <ModalContent>...</ModalContent>
  </Modal>
  ```

  ## Component Improvements

  **Bug Fixes:**
  - Button: Remove fontSize override for xs size (now handled by theme)
  - InfoSprinkle: Add optional chaining for iconButtonProps.size
  - Markdown: Reduce gap from 1.2em to 1em for better spacing
  - Pagination: Add whiteSpace="nowrap" to items per page label

  ## Documentation Updates
  - Updated theme/CLAUDE.md with new color tables and semantic token mappings
  - Updated all inline comments in colors.ts
  - Palette Storybook automatically displays new lightest shade

  ## WCAG Compliance

  All existing WCAG AA compliance maintained - no changes to `main`, `dark`, or `darker` mappings

## 3.0.0-alpha.1

### Minor Changes

- 63fa11b: Add FormIntegration component and improve Chakra UI v3 compatibility
  - Add new FormIntegration component with comprehensive documentation
  - Enhance LogicianProvider with Chakra UI v3 patterns and better theme integration
  - Update form components (Select, Input, Textarea) for v3 compatibility
  - Add comprehensive Storybook stories for Avatar, IconButton, and InfoSprinkle
  - Refine theme configuration and global styles for better consistency
  - Improve component exports in main index file

## 3.0.0-alpha.0

### Major Changes

- a827f0f: feat!: Chakra UI v3 migration with Golden Ratio Color System

  Complete migration to Chakra UI v3 with comprehensive design system overhaul and component architecture improvements.

  ## Breaking Changes

  ### Dependencies
  - **Chakra UI**: v2.8 → v3.3 (major upgrade)
  - **Removed peer dependencies**: `@emotion/styled`, `framer-motion` (no longer required in Chakra v3)
  - **Next.js**: Now supports Next.js 16 (peer dependency range extended to `^13.0.0 || ^14.0.0 || ^15.0.0 || ^16.0.0`)
    - All Next.js navigation APIs (`useRouter`, `usePathname`, `useSearchParams`) and `next/link` remain fully compatible
    - No breaking changes to Next.js integration in logician-ui components
  - **chakra-dayzed-datepicker**: upgraded to v3.0.0 for Chakra v3 compatibility

  ### Removed Components

  The following components have been removed:
  - **Alert** - Use Chakra UI's native Alert component instead
  - **AutowidthInput** - Functionality can be achieved with regular Input
  - **Carousel** & **CarouselModal** - Use external carousel libraries
  - **Chip** - Replaced by enhanced Tag component with variants
  - **DataField** - Use Field component from Chakra v3
  - **GuideCue** - Use Tooltip or Popover components
  - **UrlInput** - Use regular Input component

  ### Component API Changes

  All components have been migrated to Chakra UI v3 APIs:
  - **Button & IconButton**: `colorScheme` → `colorPalette`, new two-dimensional variant system (solid/outline/soft/ghost × primary/secondary/danger/success/warning)
  - **Tag**: Enhanced with `colorPalette` prop and comprehensive variant support, replacing Chip functionality
  - **Accordion**: New composition pattern with AccordionPanel component
  - **Checkbox**: Updated to v3 composition API, `children` prop removed (use explicit label patterns instead)
  - **Radio**: Updated to v3 composition API
  - **Switch**: Updated to v3 composition API, `children` prop removed (use explicit label patterns instead)
  - **Slider**: Updated to v3 composition API with SliderControl and SliderThumbs components
  - **Tabs**: Updated to v3 composition API and context management
  - **Toast**: New v3 API with backward compatibility wrapper
  - **Tooltip**: Updated to v3 Popover-based implementation
  - **Modal**: Migrated to Dialog component (v3)
  - **Menu**: Updated to v3 composition pattern
  - **Select**: Updated styling for v3 compatibility
  - **PasswordInput**: Enhanced stories and v3 compatibility

  ### Removed Deprecated v2 Props

  All deprecated Chakra UI v2 props have been removed. TypeScript will now error for any usage of old prop names, forcing migration to v3 syntax:
  - **Button**: Removed `colorScheme`, `isLoading`, `isDisabled`, `leftIcon`, `rightIcon`
  - **IconButton**: Removed `colorScheme`, `isLoading`, `isDisabled`, `icon`
  - **Input**: Removed `isDisabled`, `isInvalid`, `isReadOnly`
  - **Checkbox**: Removed `isChecked`, `isDisabled`, `isInvalid`
  - **Switch**: Removed `isChecked`, `isDisabled`
  - **Textarea**: Removed `isDisabled`, `isInvalid`, `isReadOnly`
  - **Tooltip**: Removed `label`, `hasArrow`, `isDisabled`, `isOpen`
  - **Modal**: Removed `isOpen`, `onClose`
  - **Toast**: Removed `position`, `isClosable`
  - **Accordion**: Removed `allowToggle`, `allowMultiple`
  - **Tag**: Removed `TagColorScheme` type alias
  - **Slider**: Removed `onChange`, `focusThumbOnChange`; changed `value`/`defaultValue` types to `number[]` only

  ## New Features

  ### Chakra UI v3 Primitives

  Added `primitives.ts` for advanced composition patterns:

  ```tsx
  import {
    V3Checkbox,
    V3RadioGroup,
    V3Switch,
    V3Slider,
  } from '@mindlogic-ai/logician-ui';

  // Use raw Chakra v3 components for maximum flexibility
  <V3Checkbox.Root>
    <V3Checkbox.HiddenInput />
    <V3Checkbox.Control>
      <V3Checkbox.Indicator />
    </V3Checkbox.Control>
    <V3Checkbox.Label>Label</V3Checkbox.Label>
  </V3Checkbox.Root>;
  ```

  Available primitives: `V3Checkbox`, `V3RadioGroup`, `V3Switch`, `V3Slider`, `V3Field`, `V3PinInput`, `V3NumberInput`, `V3Dialog`, `V3Menu`, `V3Popover`, `V3Tooltip`, `V3Accordion`, `V3Collapsible`, `V3Tabs`, `V3Avatar`, `V3Badge`, `V3Card`, `V3Table`, `V3Tag`, `V3Progress`, `V3Breadcrumb`, `V3List`

  ### Golden Ratio Color System

  Complete redesign of the color palette using mathematically harmonious color relationships based on the golden ratio (φ ≈ 1.618).

  #### New Color Primitives
  - **Blue** (`blue.50` - `blue.900`): Primary brand color palette
  - **Rose** (`rose.50` - `rose.900`): Danger/error states (replaces `red`)
  - **Green** (`green.50` - `green.900`): Success states
  - **Violet** (`violet.50` - `violet.900`): Secondary/accent color (replaces `purple`)
  - **Gold** (`gold.50` - `gold.900`): Warning states (replaces `yellow`)
  - **Gray** (`gray.0` - `gray.1500`): Extended 16-shade slate-based gray scale with cool blue undertone

  #### Semantic Token Updates

  All semantic tokens now reference the new primitive palettes:
  - `primary.*` → Blue palette (#1751D0 main)
  - `secondary.*` → Violet palette (#9117D0 main)
  - `danger.*` → Rose palette (#D01721 main)
  - `success.*` → Green palette (#1AA612 main)
  - `warning.*` → Gold palette (#D0A117 main)

  Each semantic category includes `lightest` and `darker` variants:

  ```tsx
  primary.lightest; // #E8EEFB
  primary.darker; // #04102A
  ```

  #### Gray Scale Changes
  - Added `gray.0` (#FDFDFF) for pure background
  - All gray values updated with blue undertone
  - Default body text changed from `gray.1500` to `gray.1300` (#1E2433)

  #### WCAG Accessibility

  All semantic color combinations meet WCAG 2.1 AA standards (4.5:1 minimum contrast).

  #### Color Breaking Changes
  - Gray palette values have changed significantly (now slate-based with blue undertone)
  - `primary.light` now maps to `blue.200` (#7DA0E8) instead of `blue.300`
  - `primary.main` now maps to `blue.500` (#1751D0) instead of `blue.900`
  - Default body text color changed to `gray.1300` (#1E2433)
  - Button hover states updated to use new palette shades

  #### Legacy Aliases (Deprecated)

  For backwards compatibility:
  - `purple.*` → maps to `violet.*`
  - `red.*` → maps to `rose.*`
  - `yellow.*` → maps to `gold.*`

  ### Component Enhancements
  - **Button/IconButton**: New soft variant, two-dimensional variant system, updated hover states
  - **Tag**: Full variant system replacing Chip component
  - **Badge**: Enhanced with new color palette
  - **Banner**: Updated styles for new color system
  - **Typography**: All components updated with new color tokens
  - **Breadcrumb**: v3 composition pattern support
  - **PasswordInput**: New comprehensive stories

  ## Migration Guide

  ### Dependency Updates

  ```bash
  # Update package.json
  npm install @chakra-ui/react@^3.3.0

  # Remove old peer dependencies (no longer needed)
  npm uninstall @emotion/styled framer-motion
  ```

  ### Replacing Removed Components

  ```tsx
  // Alert: Use Chakra's native Alert
  import { Alert } from '@chakra-ui/react';

  // Chip: Use Tag component
  import { Tag } from '@mindlogic-ai/logician-ui';
  <Tag colorPalette="primary" variant="solid">
    Chip content
  </Tag>;

  // DataField: Use Field component
  import { V3Field } from '@mindlogic-ai/logician-ui';

  // GuideCue: Use Tooltip
  import { Tooltip } from '@mindlogic-ai/logician-ui';
  ```

  ### Component API Updates

  ```tsx
  // Button/IconButton: colorScheme → colorPalette
  <Button colorPalette="primary" variant="solid">Submit</Button>
  <IconButton colorPalette="danger" variant="outline" aria-label="Delete" />

  // Tag: New enhanced API
  <Tag colorPalette="success" variant="soft">Active</Tag>

  // Checkbox/Switch: children prop removed
  // Before: <Checkbox>Accept terms</Checkbox>
  // After: Use Chakra v3 primitives for labels
  import { V3Checkbox } from '@mindlogic-ai/logician-ui';
  <V3Checkbox.Root>
    <V3Checkbox.HiddenInput />
    <V3Checkbox.Control>
      <V3Checkbox.Indicator />
    </V3Checkbox.Control>
    <V3Checkbox.Label>Accept terms</V3Checkbox.Label>
  </V3Checkbox.Root>

  // Slider: New composition pattern
  <Slider defaultValue={[50]}>
    <SliderControl>
      <SliderTrack>
        <SliderFilledTrack />
      </SliderTrack>
      <SliderThumbs />
    </SliderControl>
  </Slider>
  ```

  ### Color Token Updates

  ```tsx
  // Update semantic token references
  color: 'primary.main'; // #1751D0 (was different in v2)
  color: 'danger.main'; // #D01721 (rose-based)
  color: 'gray.1300'; // #1E2433 (default text)
  bg: 'gray.0'; // #FDFDFF (pure background)
  ```

  ## Documentation
  - Component migration patterns: See updated Storybook stories
  - Color system: `src/theme/Palette.stories.tsx`
  - Theme documentation: `src/theme/claude.md`
  - Chakra v3 primitives: `src/primitives.ts`

## 2.0.0

### Major Changes

- 052ff1a: Clean up dependencies and remove unused components
  - Removed `EditableImage` and `ToggleableInput` components (Formik dependencies)
  - Removed `SelectDate` component (external form dependencies)
  - Cleaned up package.json dependencies:
    - Removed unused `react-hook-form`
    - Removed unused `formik`
    - Fixed `lottie-react` → `react-lottie-player`
    - Removed unused `react-window`
  - All remaining dependencies are actively used by components
  - Improved TypeScript configuration for better compilation

- 60c5169: Remove Link component(src/components/Link), Change InfoSprinkle props
- 876a8cc: Remove color mode functionality and simplify to light mode only
  - Removed `store/colorMode.ts` and all color mode switching functionality
  - Simplified Icon, Card, and TabList components to use light mode styles only
  - Removed ErrorBoundary component (had external dependencies)
  - Recovered MonthRangePicker component and added back `date-fns` dependency
  - Created `useLocale` hook stub for MonthRangePicker support
  - Updated tsconfig.json to remove store path references and exclude problematic components
  - Design system now only supports light mode for consistency and simplicity

### Minor Changes

- 75c0f2f: Add Storybook 8.6 for interactive component development and documentation
  - Added latest Storybook 8.6 with Vite support for fast development
  - Configured Storybook with Chakra UI provider integration
  - Added development server and build scripts
  - Created proper Storybook configuration files
  - Updated project structure documentation
  - Storybook provides interactive component playground at localhost:6006

- ffe2214: Add comprehensive SVG support and fix translation paths
  - Added vite-plugin-svgr and svgo for proper SVG handling in development and Storybook
  - Created TypeScript declarations for SVG imports
  - Updated Vite and Storybook configurations to transform SVG imports into React components
  - Added optimize-icons script for SVG optimization (reduced icon sizes by 15-78%)
  - Fixed "Failed to execute 'createElement'" error in Storybook when rendering custom SVG icons
  - Moved translations to src/translations/ for better organization
  - Updated get-lang-pack.sh script to download to correct location
  - Created formatTextForMarkdown utility for translation formatting
  - Added @/translations/\* path alias to tsconfig.json

- ea6bd90: ErrorFallback 컴포넌트 추가
- 4e6661f: icon 선언 사용 방법 수정 style props 변경 <Icon icon="IoSearch" /> -> <IoSearch /> 로 변경
- 485d869: Created the LogicianProvider component
- 339c162: DatePicker(RangeDatePicker, SingleDatePicker) UI 개선
- 96e6a29: useTheme() 사용시 제네릭 타입을 전달하지 않아도 타입 추론이 가능하도록 개선
- cb6d2c5: useToast 메소드(update,close,...) 및 warning status 추가
- ea99714: useToast에서 토스트 생성시 toastId를 반환하도록 return toastId 추가
- 9f2110d: Entry file에 export되지 않은 컴포넌트들에 대해 export 추가
- 436f57b: MDXEditor 개선
  - @mdxeditor/editor 패키지 업데이트 ^1.0.0 -> ^3.45.1
  - <Box />가 이중으로 래핑되어 있어 containerProps가 제대로 적용되지 않는 문제 해결 (nesting 단계가 줄어들어 diff가 많아 보일 수 있음)
  - forwardRef를 적용하여 디자인 시스템을 사용하는 쪽에서도 에디터의 ref에 접근할 수 있도록 추가
  - 마크다운 구문 파싱 중 에러가 발생했을 때 Source Mode로 전환할 수 있도록 추가.
    - 외부에서도 onError를 prop으로 넘겨줄 수 있어서 Toast를 띄우는 등 커스텀 가능

- 8cf348b: Remove AvatarInput component
  - Removed AvatarInput component directory from src/components/
  - Removed AvatarInput export from main index.ts
  - Simplifies component API surface area

- 104b9bd: Remove ColorPicker component
  - Removed ColorPicker component directory from src/components/
  - Removed ColorPicker export from main index.ts
  - Simplifies component API by removing color selection functionality
  - ColorPicker was dependent on react-colorful which is no longer needed

- 2e9c753: Reorganize project structure with src directory for better organization
  - Moved all source code (components, utils, hooks, theme, index.ts) into src/ directory
  - Updated package.json main and types fields to point to src/index.ts
  - Updated tsconfig.json paths and includes for new structure
  - Updated Storybook configuration to find stories in src/components
  - Updated Vite configuration aliases to point to src directory
  - Created root index.ts that re-exports from src for backwards compatibility
  - Updated documentation examples to reflect new import paths
  - Follows modern project organization standards

- e365f4f: errorLogger 제거
- d5ef0ee: ErrorFallback의 errorId, timestamp prop을 optional로 변경

### Patch Changes

- 627427d: MDXEditor의 자식 팝업을 클릭했을때 에디터에 autofocus되는 이슈를 해결했습니다.
- d51e509: Migrate build system from tsup to Rollup with preserveModules for improved tree-shaking support
- 84c2a20: Typography 내 Link를 export 하지 않는 버그 수정
- c32bd4d: Informe에서 사용하는 icon과 component를 수정하였습니다
- 1a0ea5d: Switch enabled 상태에서 primary.main 색상 적용
- 1fe38fb: icon system을 도입하여 기존의 아이콘 관리 방식을 개선합니다.
- 6e58b66: 기존에는 IconMap에 없는 키인 경우 사용하지 못했는데 JSX 형식을 받아서 직접 import 하는 방식을 추가하였습니다
- 2ade984: Add factchat task mode icon
- 0fdd011: Remove react-icons dependency.
  Icons are now included directly in the logician-ui package.
- 104b9bd: Replace @chakra-ui/icons usage with custom Icon component equivalents
  - Replaced ChevronDownIcon with IoChevronDownOutline in Menu stories
  - Replaced PhoneIcon with IoCall in Input stories
  - Replaced SearchIcon with IoSearch in Input stories
  - Added IoCall icon to REACT_ICONS_MAP for phone functionality
  - Removed dependency on @chakra-ui/icons package
  - All icon functionality now uses the unified Icon component system

- b52865f: fix: ErrorFallback bgGradient 제거
- cf07d04: createIcon 을 export를 다시 해주었습니다
- ce536e6: Add src/index.ts export lint rule, Add ExpandableText export in src/index.ts
- d05891f: MDXEditor 마크다운 테이블 클릭시 focus가 되는 현상 해결
- 6506547: Fix SVG issue with tsup
- 768f361: 2ade984 변경 사항이 alpha.14에 반영되어있지 않아 재배포

## 2.0.0-alpha.24

### Patch Changes

- d51e509: Migrate build system from tsup to Rollup with preserveModules for improved tree-shaking support

## 2.0.0-alpha.23

### Minor Changes

- 339c162: DatePicker(RangeDatePicker, SingleDatePicker) UI 개선

## 2.0.0-alpha.22

### Minor Changes

- cb6d2c5: useToast 메소드(update,close,...) 및 warning status 추가

## 2.0.0-alpha.21

### Minor Changes

- ea99714: useToast에서 토스트 생성시 toastId를 반환하도록 return toastId 추가

## 2.0.0-alpha.20

### Patch Changes

- 1a0ea5d: Switch enabled 상태에서 primary.main 색상 적용

## 2.0.0-alpha.19

### Patch Changes

- b52865f: fix: ErrorFallback bgGradient 제거

## 2.0.0-alpha.18

### Patch Changes

- 627427d: MDXEditor의 자식 팝업을 클릭했을때 에디터에 autofocus되는 이슈를 해결했습니다.

## 2.0.0-alpha.17

### Patch Changes

- cf07d04: createIcon 을 export를 다시 해주었습니다

## 2.0.0-alpha.16

### Minor Changes

- 4e6661f: icon 선언 사용 방법 수정 style props 변경 <Icon icon="IoSearch" /> -> <IoSearch /> 로 변경

### Patch Changes

- 1fe38fb: icon system을 도입하여 기존의 아이콘 관리 방식을 개선합니다.
- 6e58b66: 기존에는 IconMap에 없는 키인 경우 사용하지 못했는데 JSX 형식을 받아서 직접 import 하는 방식을 추가하였습니다

## 2.0.0-alpha.15

### Patch Changes

- 768f361: 2ade984 변경 사항이 alpha.14에 반영되어있지 않아 재배포

## 2.0.0-alpha.14

### Patch Changes

- 2ade984: Add factchat task mode icon
- ce536e6: Add src/index.ts export lint rule, Add ExpandableText export in src/index.ts

## 2.0.0-alpha.13

### Patch Changes

- 84c2a20: Typography 내 Link를 export 하지 않는 버그 수정

## 2.0.0-alpha.12

### Major Changes

- 60c5169: Remove Link component(src/components/Link), Change InfoSprinkle props

## 2.0.0-alpha.11

### Minor Changes

- d5ef0ee: ErrorFallback의 errorId, timestamp prop을 optional로 변경

## 2.0.0-alpha.10

### Minor Changes

- e365f4f: errorLogger 제거

## 2.0.0-alpha.9

### Minor Changes

- 9f2110d: Entry file에 export되지 않은 컴포넌트들에 대해 export 추가

## 2.0.0-alpha.8

### Minor Changes

- ea6bd90: ErrorFallback 컴포넌트 추가

## 2.0.0-alpha.7

### Patch Changes

- d05891f: MDXEditor 마크다운 테이블 클릭시 focus가 되는 현상 해결

## 2.0.0-alpha.6

### Minor Changes

- 436f57b: MDXEditor 개선
  - @mdxeditor/editor 패키지 업데이트 ^1.0.0 -> ^3.45.1
  - <Box />가 이중으로 래핑되어 있어 containerProps가 제대로 적용되지 않는 문제 해결 (nesting 단계가 줄어들어 diff가 많아 보일 수 있음)
  - forwardRef를 적용하여 디자인 시스템을 사용하는 쪽에서도 에디터의 ref에 접근할 수 있도록 추가
  - 마크다운 구문 파싱 중 에러가 발생했을 때 Source Mode로 전환할 수 있도록 추가.
    - 외부에서도 onError를 prop으로 넘겨줄 수 있어서 Toast를 띄우는 등 커스텀 가능

## 2.0.0-alpha.5

### Minor Changes

- 96e6a29: useTheme() 사용시 제네릭 타입을 전달하지 않아도 타입 추론이 가능하도록 개선

## 2.0.0-alpha.4

### Patch Changes

- 0fdd011: Remove react-icons dependency.
  Icons are now included directly in the logician-ui package.

## 2.0.0-alpha.3

### Minor Changes

- 485d869: Created the LogicianProvider component

## 2.0.0-alpha.2

### Patch Changes

- c32bd4d: Informe에서 사용하는 icon과 component를 수정하였습니다

## 2.0.0-alpha.1

### Patch Changes

- 6506547: Fix SVG issue with tsup

## 2.0.0-alpha.0

### Major Changes

- 052ff1a: Clean up dependencies and remove unused components
  - Removed `EditableImage` and `ToggleableInput` components (Formik dependencies)
  - Removed `SelectDate` component (external form dependencies)
  - Cleaned up package.json dependencies:
    - Removed unused `react-hook-form`
    - Removed unused `formik`
    - Fixed `lottie-react` → `react-lottie-player`
    - Removed unused `react-window`
  - All remaining dependencies are actively used by components
  - Improved TypeScript configuration for better compilation

- 876a8cc: Remove color mode functionality and simplify to light mode only
  - Removed `store/colorMode.ts` and all color mode switching functionality
  - Simplified Icon, Card, and TabList components to use light mode styles only
  - Removed ErrorBoundary component (had external dependencies)
  - Recovered MonthRangePicker component and added back `date-fns` dependency
  - Created `useLocale` hook stub for MonthRangePicker support
  - Updated tsconfig.json to remove store path references and exclude problematic components
  - Design system now only supports light mode for consistency and simplicity

### Minor Changes

- 75c0f2f: Add Storybook 8.6 for interactive component development and documentation
  - Added latest Storybook 8.6 with Vite support for fast development
  - Configured Storybook with Chakra UI provider integration
  - Added development server and build scripts
  - Created proper Storybook configuration files
  - Updated project structure documentation
  - Storybook provides interactive component playground at localhost:6006

- ffe2214: Add comprehensive SVG support and fix translation paths
  - Added vite-plugin-svgr and svgo for proper SVG handling in development and Storybook
  - Created TypeScript declarations for SVG imports
  - Updated Vite and Storybook configurations to transform SVG imports into React components
  - Added optimize-icons script for SVG optimization (reduced icon sizes by 15-78%)
  - Fixed "Failed to execute 'createElement'" error in Storybook when rendering custom SVG icons
  - Moved translations to src/translations/ for better organization
  - Updated get-lang-pack.sh script to download to correct location
  - Created formatTextForMarkdown utility for translation formatting
  - Added @/translations/\* path alias to tsconfig.json

- 8cf348b: Remove AvatarInput component
  - Removed AvatarInput component directory from src/components/
  - Removed AvatarInput export from main index.ts
  - Simplifies component API surface area

- 104b9bd: Remove ColorPicker component
  - Removed ColorPicker component directory from src/components/
  - Removed ColorPicker export from main index.ts
  - Simplifies component API by removing color selection functionality
  - ColorPicker was dependent on react-colorful which is no longer needed

- 2e9c753: Reorganize project structure with src directory for better organization
  - Moved all source code (components, utils, hooks, theme, index.ts) into src/ directory
  - Updated package.json main and types fields to point to src/index.ts
  - Updated tsconfig.json paths and includes for new structure
  - Updated Storybook configuration to find stories in src/components
  - Updated Vite configuration aliases to point to src directory
  - Created root index.ts that re-exports from src for backwards compatibility
  - Updated documentation examples to reflect new import paths
  - Follows modern project organization standards

### Patch Changes

- 104b9bd: Replace @chakra-ui/icons usage with custom Icon component equivalents
  - Replaced ChevronDownIcon with IoChevronDownOutline in Menu stories
  - Replaced PhoneIcon with IoCall in Input stories
  - Replaced SearchIcon with IoSearch in Input stories
  - Added IoCall icon to REACT_ICONS_MAP for phone functionality
  - Removed dependency on @chakra-ui/icons package
  - All icon functionality now uses the unified Icon component system

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added

- Initial release of Logician Design System
- 70+ React components built on Chakra UI
- Complete TypeScript support
- Comprehensive component library including:
  - Core components (Button, Card, Badge, Tag)
  - Form components (Input, Select, Checkbox, Radio, etc.)
  - Navigation components (Breadcrumb, Pagination, Menu, Tabs)
  - Feedback components (Alert, Toast, Modal, Tooltip)
  - Data display components (Table, Avatar, Typography, Code)
  - Media components (Icon, Logo)
- Storybook documentation for all components
- Built-in utilities and state management
- Responsive design system
- Accessibility features
- Tree-shakable exports

### Dependencies

- React 18+ support
- Chakra UI 2.8+ integration
- React Icons integration
- TypeScript support
- Emotion styling system
