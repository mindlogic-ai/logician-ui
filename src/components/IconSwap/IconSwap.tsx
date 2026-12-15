import { CSSProperties, ForwardedRef, forwardRef } from 'react';
import { chakra } from '@chakra-ui/react';

import { mergeCss } from '@/utils/mergeCss';

import {
  iconCrossfadeCell,
  iconCrossfadeGlyph,
  iconRotate,
} from './IconSwap.styles';
import { IconSwapProps } from './IconSwap.types';

/**
 * An icon that changes with its control's state — the attach button's `+`
 * turning into `×` while its menu is open, a copy icon becoming a check.
 *
 * - `mode="rotate"` (default): **one** glyph turned in place, 135° by default.
 *   For pairs that are rotations of each other.
 * - `mode="crossfade"`: two glyphs in one cell, the old one shrinking out on
 *   the short clock while the new one grows in. For pairs that are not.
 *
 * It goes *inside* an `IconButton` and changes nothing about it — the button
 * keeps its label, its press and its focus ring. Label the button for what it
 * does in its current state (`aria-expanded` for a menu trigger, or a label
 * that changes); the icon itself is decorative and hidden from assistive tech.
 *
 * Renders one `<span>` (`inline-flex` / `inline-grid`), so it is valid inside a
 * `<button>`.
 *
 * ```tsx
 * <IconButton aria-label="첨부" aria-expanded={open} onClick={toggle}>
 *   <IconSwap swapped={open} from={<PlusIcon />} />
 * </IconButton>
 *
 * <IconButton aria-label={copied ? '복사됨' : '복사'} onClick={copy}>
 *   <IconSwap mode="crossfade" swapped={copied} from={<CopyIcon />} to={<CheckIcon />} />
 * </IconButton>
 * ```
 */
export const IconSwap = forwardRef(
  (props: IconSwapProps, ref?: ForwardedRef<HTMLSpanElement>) => {
    if (props.mode === 'crossfade') {
      const { swapped, from, to, mode: _mode, css, ...rest } = props;
      return (
        <chakra.span
          ref={ref}
          aria-hidden
          {...rest}
          css={mergeCss(iconCrossfadeCell, css)}
        >
          <chakra.span
            css={iconCrossfadeGlyph}
            data-hidden={swapped || undefined}
          >
            {from}
          </chakra.span>
          <chakra.span
            css={iconCrossfadeGlyph}
            data-hidden={!swapped || undefined}
          >
            {to}
          </chakra.span>
        </chakra.span>
      );
    }

    const { swapped, from, angle, mode: _mode, css, style, ...rest } = props;
    return (
      <chakra.span
        ref={ref}
        aria-hidden
        data-swapped={swapped || undefined}
        {...rest}
        // The angle rides an inline custom property, not `css`, so each angle
        // a caller picks does not compile a class of its own.
        style={
          angle === undefined
            ? style
            : ({
                ...style,
                '--icon-swap-angle': `${angle}deg`,
              } as CSSProperties)
        }
        css={mergeCss(iconRotate, css)}
      >
        {from}
      </chakra.span>
    );
  }
);

IconSwap.displayName = 'IconSwap';
