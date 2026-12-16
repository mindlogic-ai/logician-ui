import React, { forwardRef } from 'react';
import { Text as ChakraText } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { TypographyOwnProps } from './Typography.types';

const TextImpl = forwardRef<HTMLParagraphElement, TypographyOwnProps>(
  (props, ref) => {
    const { fontSize, ...rest } = props;

    return (
      <ChakraText
        ref={ref}
        as="p"
        textStyle="p"
        // The text style always applies; an explicit size overrides only its size.
        fontSize={pinFontSize(fontSize)}
        color="fg.default"
        {...omitUndefined(rest)}
      />
    );
  }
);

TextImpl.displayName = 'Text';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const Text = polymorphic<TypographyOwnProps, 'p'>(TextImpl);
