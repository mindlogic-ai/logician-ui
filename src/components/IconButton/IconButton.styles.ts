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
 * How far the hit area reaches past each edge of a button smaller than
 * 44px: half the shortfall, and 0 once the button is 44px or larger. Top and
 * bottom percentages resolve against the button's height and left/right
 * against its width, so one value centres the area on both axes.
 */
const HIT_OUTSET = `min(0px, calc((100% - ${ICON_BUTTON_MIN_HIT}) / 2))`;

/**
 * A control a following IconButton's hit area must not cover. The leading `*`
 * matters: stylis glues a selector that starts with `:` onto the button's own
 * class, which would only match a neighbour with the identical style hash.
 */
const PRECEDING_CONTROL =
  '*:is(button, a[href], input, select, textarea, [role="button"], [role="checkbox"], [role="switch"], [role="tab"])';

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
 * **Neighbours.** Chakra's button is `position: relative` + `isolation:
 * isolate`, so each button paints and hit-tests as one layer in DOM order: a
 * later button's area would sit on top of the earlier button's visible edge
 * when the gap between them is under the outset (6px for a 32px button). A
 * z-index cannot lift the earlier one back over it from inside that isolated
 * layer. So an IconButton directly after another control does not reach back
 * toward it (`inset-inline-start: 0`); the earlier control's own area fills
 * the gap and is painted under this button's visible box. Every visible box
 * therefore keeps its own taps. The cost is that such a button's area is
 * shorter on its leading side.
 *
 * A component that puts an IconButton in a tight slot next to its own
 * control, where the button is not a direct sibling of it, confines the area
 * itself: `NavListItem`'s trailing action is the case in this library.
 *
 * An ancestor with `overflow: hidden` clips the area like anything else.
 */
export const iconButtonHitArea: SystemStyleObject = {
  '@media (pointer: coarse)': {
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: HIT_OUTSET,
    },
    // Nested rather than `… + &::before`: Chakra's selector type only
    // accepts text on one side of `&`. The emitted CSS is the same.
    [`${PRECEDING_CONTROL} + &`]: {
      '&::before': { insetInlineStart: 0 },
    },
  },
};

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
