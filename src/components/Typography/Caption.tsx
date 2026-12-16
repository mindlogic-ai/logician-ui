import { forwardRef } from 'react';
import { Text } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { TypographyOwnProps } from './Typography.types';

/**
 * The smallest tier in the body type scale (`textStyle="caption"`, ~11–12px),
 * one step below {@link Subtext}. Use it for de-emphasised metadata — message
 * timestamps, counts, statuses, helper microcopy, table sub-values — text that
 * supports the content without competing with it.
 *
 * Scale: `Text` (p, 14–16px) → `Subtext` (12.88–14px) → `Caption` (11–12px).
 *
 * Defaults to `fg.subtle` since captions are the most de-emphasised tier in
 * the scale; every aspect stays one Chakra prop away, so a brand/status
 * variant is a single override (e.g. `color="danger.fg"`). Passing `fontSize`
 * replaces only the size; the rest of `textStyle="caption"` stays.
 */
const CaptionImpl = forwardRef<HTMLParagraphElement, TypographyOwnProps>(
  (props, ref) => {
    const { fontSize, ...rest } = props;

    return (
      <Text
        ref={ref}
        textStyle="caption"
        // The text style always applies; an explicit size overrides only its size.
        fontSize={pinFontSize(fontSize)}
        color="fg.subtle"
        {...omitUndefined(rest)}
      />
    );
  }
);

CaptionImpl.displayName = 'Caption';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const Caption = polymorphic<TypographyOwnProps, 'p'>(CaptionImpl);
