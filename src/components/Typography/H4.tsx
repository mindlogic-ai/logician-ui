import { forwardRef } from 'react';
import { Heading } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { HeadingOwnProps } from './Typography.types';

const H4Impl = forwardRef<HTMLHeadingElement, HeadingOwnProps>((props, ref) => {
  const { fontSize, ...rest } = props;

  return (
    <Heading
      ref={ref}
      as="h4"
      color="fg.emphasized"
      textStyle="h4"
      // The text style always applies; an explicit size overrides only its size.
      fontSize={pinFontSize(fontSize)}
      {...omitUndefined(rest)}
    />
  );
});

H4Impl.displayName = 'H4';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const H4 = polymorphic<HeadingOwnProps, 'h4'>(H4Impl);
