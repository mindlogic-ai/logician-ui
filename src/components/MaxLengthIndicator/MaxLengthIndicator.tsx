import { useEffect, useState } from 'react';
import { TextProps } from '@chakra-ui/react';

import { omitUndefined } from '../../utils/omitUndefined';
import { Subtitle } from '../Typography';

export const MaxLengthIndicator = ({
  value,
  maxLength,
  ...rest
}: {
  value: number;
  maxLength: number;
} & TextProps) => {
  const [currentValue, setCurrentValue] = useState<number>(0);

  useEffect(() => {
    setCurrentValue(value);
  }, [value]);

  return (
    <Subtitle
      textStyle="subtext"
      color="fg.subtle"
      // Fixed-width digits: the counter changes on every keypress and must not
      // shift its own width as it does.
      fontVariantNumeric="tabular-nums"
      {...omitUndefined(rest)}
    >
      {currentValue}/{maxLength}
    </Subtitle>
  );
};
