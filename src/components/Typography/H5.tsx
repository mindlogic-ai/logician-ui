import { forwardRef } from 'react';
import { Heading } from '@chakra-ui/react';

import { polymorphic } from '../../types/polymorphic';
import { omitUndefined } from '../../utils/omitUndefined';
import { pinFontSize } from './pinFontSize';
import { HeadingOwnProps } from './Typography.types';

const H5Impl = forwardRef<HTMLHeadingElement, HeadingOwnProps>((props, ref) => {
  const { fontSize, ...rest } = props;

  return (
    <Heading
      ref={ref}
      as="h5"
      color="fg.emphasized"
      textStyle="h5"
      // The text style always applies; an explicit size overrides only its size.
      fontSize={pinFontSize(fontSize)}
      {...omitUndefined(rest)}
    />
  );
});

H5Impl.displayName = 'H5';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const H5 = polymorphic<HeadingOwnProps, 'h5'>(H5Impl);
