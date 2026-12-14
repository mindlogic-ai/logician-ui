import { ForwardedRef, forwardRef } from 'react';
import { IconButton as ChakraIconButton } from '@chakra-ui/react';

import { focusRing } from '@/utils/focusRing';

import { polymorphic } from '../../types/polymorphic';
import {
  isLegacyButtonProps,
  resolveLegacyButtonVariant,
  warnLegacyButtonProps,
} from '../Button/Button.legacy';
import { buttonTransition, cssList } from '../Button/Button.styles';
import { getIconButtonStyles, iconButtonHitArea } from './IconButton.styles';
import {
  IconButtonOwnProps,
  IconButtonProps,
  IconButtonVariant,
} from './IconButton.types';

/**
 * IconButton — one `variant` role per button (5.0 BAZE palette).
 *
 * @example
 * ```tsx
 * <IconButton aria-label="닫기"><XIcon /></IconButton> // ghost
 * <IconButton aria-label="삭제" isDestructive><TrashIcon /></IconButton>
 * <IconButton aria-label="추가" variant="primary"><PlusIcon /></IconButton>
 * <IconButton aria-label="보내기" variant="action"><SendIcon /></IconButton>
 * ```
 */
const IconButtonImpl = forwardRef(
  (
    {
      variant: variantProp,
      isDestructive: isDestructiveProp = false,
      children,
      css: cssProp,
      ...restWithLegacy
    }: IconButtonProps,
    ref?: ForwardedRef<HTMLButtonElement>
  ) => {
    // 4.x `colorPalette` / old variant names from untyped callers — mapped,
    // never forwarded to Chakra. See `Button.legacy.ts`.
    const { colorPalette: legacyPalette, ...rest } =
      restWithLegacy as typeof restWithLegacy & { colorPalette?: unknown };

    let variant: IconButtonVariant = variantProp ?? 'ghost';
    let isDestructive = isDestructiveProp;
    if (isLegacyButtonProps('icon', legacyPalette, variantProp)) {
      const resolved = resolveLegacyButtonVariant(
        'icon',
        legacyPalette,
        variantProp
      );
      warnLegacyButtonProps('IconButton', legacyPalette, variantProp, resolved);
      variant = resolved.variant as IconButtonVariant;
      isDestructive = isDestructive || resolved.isDestructive;
    }

    const styles = getIconButtonStyles(variant, isDestructive);
    // A call site that draws its own `::before` (a dot, a ring) keeps it:
    // the touch area would otherwise replace its insets on touch screens.
    const ownsBefore = usesBefore(rest) || usesBefore(cssProp);

    return (
      <ChakraIconButton
        ref={ref}
        border="1px solid"
        rounded="full"
        {...styles}
        {...focusRing}
        // Same press as Button: it inherits the `_active` scale from the shared
        // styles, but Chakra's `common` transition list has no `scale`, so the
        // press used to snap. Same clock and reduced-motion guard as Button.
        scale="1"
        transition={buttonTransition}
        animationStyle="composite"
        data-variant={variant}
        data-destructive={isDestructive || undefined}
        {...rest}
        // The open state (`aria-expanded="true"`, see `withOpenState`) is a
        // nested selector, so it lives in `css`; merged so a call site's `css`
        // adds to it instead of dropping it. Passed as an array so Chakra
        // normalizes each entry (responsive values survive). The 44px touch
        // area goes first so a call site can still override it.
        css={cssList(
          ownsBefore ? undefined : iconButtonHitArea,
          cssList(styles.css, cssProp)
        )}
      >
        {children}
      </ChakraIconButton>
    );
  }
);

/**
 * Whether style props or a `css` value style the button's OWN `::before`:
 * `_before`, `::before`, or a selector on the button itself such as
 * `&::before` / `&:hover::before`, at any depth (state props such as
 * `_focusVisible={{ _before }}` included). A descendant's `::before`
 * (`& > span::before`) does not count.
 */
const OWN_BEFORE = /^&?[^\s>+~]*::before$/;
/** Drop selector arguments (`:is(a, b)`) so their spaces aren't combinators. */
const withoutArgs = (selector: string) => {
  let out = selector;
  for (let prev = ''; prev !== out; ) {
    prev = out;
    out = out.replace(/\([^()]*\)/g, '');
  }
  return out;
};
const usesBefore = (value: unknown, depth = 0): boolean => {
  if (!value || typeof value !== 'object' || depth > 4) return false;
  if (Array.isArray(value)) {
    return value.some((entry) => usesBefore(entry, depth + 1));
  }
  return Object.entries(value).some(([key, entry]) => {
    const own = withoutArgs(key);
    return (
      ((key === '_before' || OWN_BEFORE.test(own)) &&
        !!entry &&
        typeof entry === 'object') ||
      ((key.startsWith('_') ||
        key.startsWith('@') ||
        (key.startsWith('&') && !/[\s>+~]/.test(own))) &&
        usesBefore(entry, depth + 1))
    );
  });
};

/** Type-level polymorphism over the same runtime — see the note on `Button`. */
IconButtonImpl.displayName = 'IconButton';

export const IconButton = polymorphic<IconButtonOwnProps>(IconButtonImpl);
