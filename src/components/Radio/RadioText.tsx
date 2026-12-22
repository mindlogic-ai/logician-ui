import { forwardRef } from 'react';
import { RadioGroup } from '@chakra-ui/react';

export const RadioText = forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<typeof RadioGroup.ItemText>
>((props, ref) => (
  <RadioGroup.ItemText
    ref={ref}
    cursor="inherit"
    // See Checkbox.Label: a screen-reader-only label leaves the control to
    // take the touch area.
    data-sr-only={props.srOnly ? '' : undefined}
    {...props}
  />
));
RadioText.displayName = 'Radio.Text';
