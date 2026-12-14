import {
  ButtonProps as ChakraButtonProps,
  SystemStyleObject,
} from '@chakra-ui/react';

import { disabledControl, disabledText } from '@/utils/disabledControl';

import { resolveLegacyButtonVariant } from '../Button/Button.legacy';
import {
  buttonColorPalettes,
  buttonVariantStyles,
  withOpenState,
} from '../Button/Button.styles';
import {
  ButtonColorPalette,
  LegacyButtonVariant,
} from '../Button/Button.types';
import { IconButtonVariant } from './IconButton.types';

type StyleProps = Partial<ChakraButtonProps>;

const PRESSED = '0.97';

/**
 * IconButton styles per role (prototype gallery `.ib`, `.ib.secondary`,
 * `.ib.primary`, `.send`).
 *
 * The filled roles reuse Button's so the two never drift; the icon-only roles
 * differ from Button's ghost/secondary in one way — the resting glyph is
 * `fg.icon` (3:1 non-text) and darkens to `fg.default` on hover.
 */
export const iconButtonVariantStyles: Record<IconButtonVariant, StyleProps> = {
  ghost: {
    borderColor: 'transparent',
    bgColor: 'transparent',
    color: 'fg.icon',
    _hover: { bgColor: 'primary.wash', color: 'fg.default' },
    _active: { bgColor: 'primary.washActive', scale: PRESSED },
    _disabled: { ...disabledText },
  },
  secondary: {
    borderColor: 'border.default', // same light outline as Button secondary
    bgColor: 'transparent',
    color: 'fg.icon',
    _hover: { bgColor: 'primary.wash', color: 'fg.default' },
    _active: { bgColor: 'primary.washActive', scale: PRESSED },
    _disabled: { ...disabledControl },
  },
  primary: buttonVariantStyles.primary,
  danger: buttonVariantStyles.danger,
  /** The coral SEND button. */
  action: {
    borderColor: 'transparent',
    bgColor: 'send.bg',
    color: 'send.fg',
    _hover: { bgColor: 'send.bgHover' },
    _active: { bgColor: 'send.bgActive', scale: PRESSED },
    _disabled: { ...disabledControl },
  },
};

/** WCAG 2.5.5 / Apple HIG minimum touch target. */
export const ICON_BUTTON_MIN_HIT = '44px';

/**
 * The custom properties a parent sets to cap how far its IconButtons' touch
 * area may reach past their drawn edge. Custom properties inherit, so a cap
 * set on a row or slot reaches every IconButton inside it, through any
 * wrapper, and touches nothing else. Set them with `iconButtonHitLimit`.
 */
export const iconButtonHitVars = {
  block: '--icon-button-hit-block',
  inlineStart: '--icon-button-hit-inline-start',
  inlineEnd: '--icon-button-hit-inline-end',
  /** The gap between controls in a row; set it with `iconButtonRow`. */
  gap: '--icon-button-hit-gap',
} as const;

/** Set on the button itself when a control sits right next to it. */
const NEIGHBOUR_START = '--icon-button-hit-neighbour-start';
const NEIGHBOUR_END = '--icon-button-hit-neighbour-end';
/**
 * Half the declared row gap, plus the button's own 1px border: insets are
 * measured from the padding box, so without it the two areas would stop 1px
 * short of the midpoint each. With no declared gap the area ends at the
 * button's border.
 */
const HALF_GAP = `calc(var(${iconButtonHitVars.gap}, 0px) / 2 + 1px)`;

/**
 * How far the area reaches past one edge: half the shortfall to 44px (0 once
 * the button is 44px or larger), and never more than the parent's cap.
 * Top/bottom percentages resolve against the button's height and
 * left/right against its width, so the same value centres it on both axes.
 * Insets are negative outward, hence `max` of two negatives = the smaller
 * reach.
 */
const hitOutset = (...capVars: string[]) =>
  `max(${[
    `min(0px, calc((100% - ${ICON_BUTTON_MIN_HIT}) / 2))`,
    ...capVars.map((v) => `calc(-1 * var(${v}, ${ICON_BUTTON_MIN_HIT}))`),
  ].join(', ')})`;

/**
 * Cap the touch area of every IconButton inside an element, for dense rows
 * where 44px would reach into the next row or over the row's own control.
 * Values are lengths past the drawn edge (`'0px'` = none on that side).
 *
 * ```tsx
 * <Flex py={2} css={iconButtonHitLimit({ block: '0.5rem' })}>…</Flex>
 * ```
 */
export const iconButtonHitLimit = (limit: {
  block?: string;
  inlineStart?: string;
  inlineEnd?: string;
}): SystemStyleObject => ({
  ...(limit.block !== undefined && { [iconButtonHitVars.block]: limit.block }),
  ...(limit.inlineStart !== undefined && {
    [iconButtonHitVars.inlineStart]: limit.inlineStart,
  }),
  ...(limit.inlineEnd !== undefined && {
    [iconButtonHitVars.inlineEnd]: limit.inlineEnd,
  }),
});

/**
 * Controls an IconButton's area must not cover. `*` first: stylis glues a
 * selector that starts with `:` onto the button's own class, which would only
 * match a neighbour with the identical style hash.
 */
const CONTROLS =
  ':is(button, a[href], input, select, textarea, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"], [role="combobox"])';

/**
 * A touch target of at least 44×44 around every IconButton, without changing
 * what it draws.
 *
 * The ink stays the size the call site chose (a 32px row icon stays 32px);
 * the extra target is an invisible, centred `::before`. A pseudo-element
 * hit-tests as its button, so a tap in that band activates the button, and
 * `elementFromPoint` there returns it.
 *
 * **Touch only (`pointer: coarse`).** A mouse does not need the extra area,
 * and dense desktop toolbars (gap 1–4px) would otherwise have overlapping
 * areas with a hover wash that starts outside the icon. Same scoping, and the
 * same reasoning, as `noZoomOnFocus` and the Select clear trigger: it is a
 * property of the input device, not of the viewport width.
 *
 * **In a tight row the area is 44px tall but only as wide as the button
 * plus half of each gap.** Toward a control right before or after it, an
 * IconButton reaches half the row gap declared with `iconButtonRow` (0 when
 * none is declared), so neighbours meet at the midpoint and every area is
 * centred on its icon. This has to be declared because CSS cannot measure the
 * gap, and guessing would let one area cover the next button: Chakra's button
 * is `position: relative` + `isolation: isolate`, so a later button paints
 * and hit-tests over an earlier one. Free sides, top and bottom reach the
 * full amount. A row that needs a full 44×44 on every button needs
 * `44px − size` of gap.
 *
 * **Rows stacked closer than 44px** (file lists, nav lists, menus) need a cap
 * from the parent, `iconButtonHitLimit` — `FileItem` and `NavListItem` set
 * one. Vertical stacks of bare IconButtons closer than the reach, and
 * `row-reverse` rows, are not detected; cap them the same way.
 *
 * A disabled IconButton's extra area does not take taps. A call site that
 * styles `_before` itself gets no area (see `IconButton`). The area anchors
 * itself (`translate: 0 0`), so a `position: static` button keeps it on its
 * own box. Like any
 * absolutely positioned box, the area adds to a scroll container's
 * overflow when it reaches past the container's padding edge; a button flush
 * with a viewport or panel edge caps that side (`Pagination`'s next button).
 */
export const iconButtonHitArea: SystemStyleObject = {
  '@media (pointer: coarse)': {
    // The area's insets are percentages of its containing block, which must
    // be the button. Chakra's `position: relative` and the resting
    // `scale="1"` both make it one, but a call site can clear either —
    // `<Drawer.CloseTrigger asChild position="static">` arrives as a merged
    // class that IconButton never sees. A non-`none` `translate` is a
    // containing block too and moves nothing, so the area anchors itself.
    // `:where()` keeps it at zero specificity: a caller's own `translate`
    // (centring with `0 -50%`) always wins, and any value but `none` anchors.
    // Chakra's selector type wants `&` at an end; the emitted `:where()` is
    // what keeps the specificity at zero, so the type is widened here only.
    ...({ '*:where(&)': { translate: '0 0' } } as unknown as SystemStyleObject),
    '&::before': {
      content: '""',
      position: 'absolute',
      insetBlock: hitOutset(iconButtonHitVars.block),
      insetInlineStart: hitOutset(
        iconButtonHitVars.inlineStart,
        NEIGHBOUR_START
      ),
      insetInlineEnd: hitOutset(iconButtonHitVars.inlineEnd, NEIGHBOUR_END),
    },
    // Toward a control right before or after it (a hidden element between
    // takes no space, so up to two are skipped), the area reaches half the
    // declared row gap: neighbours meet at the midpoint, each area centred
    // on its own icon, and no area covers another control's visible box
    // whatever the paint order. No declared gap = no reach toward it.
    // Nested rather than `… + &::before`: Chakra's selector type only accepts
    // text on one side of `&`.
    [`*${CONTROLS}:not([hidden]) + &`]: { [NEIGHBOUR_START]: HALF_GAP },
    [`*${CONTROLS}:not([hidden]) + [hidden] + &`]: {
      [NEIGHBOUR_START]: HALF_GAP,
    },
    [`*${CONTROLS}:not([hidden]) + [hidden] + [hidden] + &`]: {
      [NEIGHBOUR_START]: HALF_GAP,
    },
    // One `:has()` with a relative selector list, not three rules.
    [`&:has(+ ${CONTROLS}:not([hidden]), + [hidden] + ${CONTROLS}:not([hidden]), + [hidden] + [hidden] + ${CONTROLS}:not([hidden]))`]:
      { [NEIGHBOUR_END]: HALF_GAP },
    '&:is(:disabled, [aria-disabled="true"])::before': {
      pointerEvents: 'none',
    },
  },
};

/**
 * Props for a row of controls: its `gap`, and the same gap told to its
 * IconButtons, so each touch area reaches half of it toward its neighbour and
 * the areas meet at the midpoint, centred on their icons. Spread it first and
 * pass no `gap` or `css` after it: the gap is a style prop so it wins over a
 * Stack's default gap (a `gap` inside `css` loses to it), and a later `gap`
 * or `css` would leave the areas assuming the wrong gap. px or rem only.
 *
 * ```tsx
 * <HStack {...iconButtonRow('4px')}>…</HStack>
 * ```
 *
 * In a tight row the area is 44px tall but only as wide as the button plus
 * half of each gap; a full 44×44 needs `44px − size` of gap.
 */
/**
 * A plain CSS length. A spacing token (`'1'`) would set the flex gap but
 * leave the hit areas an invalid `calc()`, which collapses them, so tokens
 * are refused by the type.
 */
export type IconButtonRowGap = `${number}px` | `${number}rem`;

export const iconButtonRow = (
  gap: IconButtonRowGap
): { gap: string; css: SystemStyleObject } => ({
  gap,
  // Set on the row's own buttons and links, not on the row: the property
  // inherits, and a nested row with a different (or no) gap must not see it.
  // A button inside a wrapper gets no declared gap, so it does not reach
  // toward its neighbour at all.
  css: {
    '& > :is(button, a, [role="button"])': { [iconButtonHitVars.gap]: gap },
  },
});

export const iconButtonVariants: IconButtonVariant[] = [
  'ghost',
  'secondary',
  'primary',
  'danger',
  'action',
];

/** `isDestructive` recolours the glyph on these only. */
const destructiveCapable: readonly IconButtonVariant[] = ['ghost', 'secondary'];

export const getIconButtonStyles = (
  variant: IconButtonVariant = 'ghost',
  isDestructive = false
): StyleProps => {
  const base =
    iconButtonVariantStyles[variant] ?? iconButtonVariantStyles.ghost;
  // Open state (`aria-expanded="true"`) derived like Button's — see
  // `withOpenState`.
  if (!isDestructive || !destructiveCapable.includes(variant)) {
    return withOpenState(base);
  }
  return withOpenState({
    ...base,
    color: 'danger.fg',
    _hover: { ...(base._hover as object), color: 'danger.fg' },
  });
};

const legacyVariants: LegacyButtonVariant[] = [
  'solid',
  'soft',
  'outline',
  'ghost',
];

/**
 * @deprecated 4.x grid, derived from `iconButtonVariantStyles` through the
 * IconButton column of the codemod table. Use `iconButtonVariantStyles`.
 */
export const iconButtonColorPaletteStyles = Object.fromEntries(
  buttonColorPalettes.map((palette) => [
    palette,
    Object.fromEntries(
      legacyVariants.map((variant) => {
        const mapped = resolveLegacyButtonVariant('icon', palette, variant);
        return [
          variant,
          getIconButtonStyles(
            mapped.variant as IconButtonVariant,
            mapped.isDestructive
          ),
        ];
      })
    ),
  ])
) as Record<ButtonColorPalette, Record<LegacyButtonVariant, StyleProps>>;

export {
  /** @deprecated 5.0 removed `colorPalette`. */
  buttonColorPalettes as iconButtonColorPalettes,
  /** @deprecated 5.0 removed `colorPalette`. */
  buttonColorPalettes as iconButtonColorSchemes,
  /** @deprecated Use iconButtonVariantStyles. */
  iconButtonColorPaletteStyles as iconButtonColorSchemeStyles,
};
