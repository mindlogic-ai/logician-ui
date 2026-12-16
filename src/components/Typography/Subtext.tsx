import React, { forwardRef } from 'react';
import { Text } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { TypographyOwnProps } from './Typography.types';

const SubtextImpl = forwardRef<HTMLParagraphElement, TypographyOwnProps>(
  (props, ref) => {
    const { fontSize, ...rest } = props;

    return (
      <Text
        ref={ref}
        textStyle="subtext"
        // The text style always applies; an explicit size overrides only its size.
        fontSize={pinFontSize(fontSize)}
        color="fg.default"
        {...omitUndefined(rest)}
      />
    );
  }
);

SubtextImpl.displayName = 'Subtext';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const Subtext = polymorphic<TypographyOwnProps, 'p'>(SubtextImpl);
