import { forwardRef } from 'react';
import { Text } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { TypographyOwnProps } from './Typography.types';

/**
 * Small, uppercase, letter-spaced label used as a section "eyebrow" or category
 * heading (e.g. an "EXECUTION MODE" eyebrow above a panel heading, or a
 * "RECENT" group label).
 *
 * Part of the typography scale alongside `Subtext` — it shares the subtext size
 * but adds the baked-in overline styling (`textStyle="overline"`: uppercase,
 * wider tracking (none when the language is Korean), medium weight). Every
 * aspect stays one Chakra prop away, so brand/status variants are a single
 * override (e.g. `color="fg.default"`, `fontWeight="extrabold"`).
 */
const OverlineImpl = forwardRef<HTMLParagraphElement, TypographyOwnProps>(
  (props, ref) => {
    const { fontSize, ...rest } = props;

    return (
      <Text
        ref={ref}
        textStyle="overline"
        // The text style always applies; an explicit size overrides only its size.
        fontSize={pinFontSize(fontSize)}
        color="fg.muted"
        {...omitUndefined(rest)}
      />
    );
  }
);

OverlineImpl.displayName = 'Overline';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const Overline = polymorphic<TypographyOwnProps, 'p'>(OverlineImpl);
