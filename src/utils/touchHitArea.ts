import type { SystemStyleObject } from '@chakra-ui/react';

/** WCAG 2.5.5 / Apple HIG minimum touch target. */
export const MIN_HIT = '44px';

/**
 * The custom properties a parent sets to cap how far a control's touch area
 * may reach past its drawn edge. Custom properties inherit, so a cap set on a
 * row or slot reaches every control inside it and touches nothing else. Set
 * them with `iconButtonHitLimit`; the names keep their IconButton prefix
 * because that is where they started and consumers already set them.
 */
export const hitCapVars = {
  block: '--icon-button-hit-block',
  inlineStart: '--icon-button-hit-inline-start',
  inlineEnd: '--icon-button-hit-inline-end',
} as const;

/**
 * How far the area reaches past one edge: half the shortfall to 44px (0 once
 * the control is 44px or larger), and never more than any of the caps.
 * Top/bottom percentages resolve against the control's height and left/right
 * against its width, so the same value centres it on both axes. Insets are
 * negative outward, hence `max` of two negatives = the smaller reach.
 */
export const hitOutset = (...capVars: string[]) =>
  `max(${[
    `min(0px, calc((100% - ${MIN_HIT}) / 2))`,
    ...capVars.map((v) => `calc(-1 * var(${v}, ${MIN_HIT}))`),
  ].join(', ')})`;

/**
 * The rules of {@link touchHitArea}, without the media query, for a component
 * that adds its own (IconButton adds neighbour detection). `inlineStart` /
 * `inlineEnd` are extra cap properties for that side.
 */
export const touchHitAreaRules = ({
  inlineStart = [],
  inlineEnd = [],
}: {
  inlineStart?: string[];
  inlineEnd?: string[];
} = {}): SystemStyleObject => ({
  // The area's insets are percentages of its containing block, which must be
  // the control. A non-`none` `translate` makes the control one and moves
  // nothing, so the area anchors itself even on a `position: static` control.
  // `:where()` keeps it at zero specificity: a caller's own `translate`
  // (centring with `0 -50%`) always wins, and any value but `none` anchors.
  // Chakra's selector type wants `&` at an end; the emitted `:where()` is
  // what keeps the specificity at zero, so the type is widened here only.
  ...({ '*:where(&)': { translate: '0 0' } } as unknown as SystemStyleObject),
  '&::before': {
    content: '""',
    position: 'absolute',
    insetBlock: hitOutset(hitCapVars.block),
    insetInlineStart: hitOutset(hitCapVars.inlineStart, ...inlineStart),
    insetInlineEnd: hitOutset(hitCapVars.inlineEnd, ...inlineEnd),
  },
  // A disabled control's extra area takes no taps.
  '&:is(:disabled, [aria-disabled="true"], [data-disabled])::before': {
    pointerEvents: 'none',
  },
});

/**
 * A touch target of at least 44×44 around a small control, without changing
 * what it draws: an invisible, centred `::before`. A pseudo-element hit-tests
 * as its element, so a tap in that band activates the control.
 *
 * **Touch only (`pointer: coarse`).** A mouse does not need the extra area,
 * and dense desktop rows would otherwise get overlapping areas. It is a
 * property of the input device, not of the viewport width.
 *
 * The control must not draw its own `::before`. Where controls sit closer
 * than 44px, cap the reach from the parent with `iconButtonHitLimit`. See
 * `iconButtonHitArea` for the IconButton version, which also stops halfway
 * to a neighbouring control in a row.
 */
export const touchHitArea: SystemStyleObject = {
  '@media (pointer: coarse)': touchHitAreaRules(),
};

/**
 * {@link touchHitArea} for a Checkbox / Radio / Switch control with no visible
 * label beside it: a row-select checkbox in a table (label `srOnly`), a bare
 * settings switch.
 *
 * A visibly labelled control already has a wider target, its label, and such
 * controls are usually stacked 8–12px apart, so a 44px area on each would
 * reach over the next option and a tap between two could pick the wrong one.
 * The rule matches when the control's own root (the `<label>` of a checkbox
 * or switch, the item of a radio) has no label part as a direct child, or
 * only a screen-reader-only one (`Checkbox.Label` / `Switch.Label` /
 * `Radio.Text` mark `srOnly` with `data-sr-only`). Browsers without `:has()`
 * drop the rule and draw the control as before.
 */
const VISIBLE_LABEL =
  '> [data-part="label"]:not([data-sr-only]), > [data-part="item-text"]:not([data-sr-only])';

export const unlabelledControlHitArea: SystemStyleObject = {
  '@media (pointer: coarse)': {
    [`*:not(:has(${VISIBLE_LABEL})) > &`]: touchHitAreaRules(),
  },
};
