import { forwardRef } from 'react';
import { Checkbox as ChakraCheckbox } from '@chakra-ui/react';

export const CheckboxLabel = forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<typeof ChakraCheckbox.Label>
>((props, ref) => (
  <ChakraCheckbox.Label
    ref={ref}
    cursor="inherit"
    // Marks a screen-reader-only label, so the control knows nothing visible
    // sits beside it and takes the touch area (utils/touchHitArea).
    data-sr-only={props.srOnly ? '' : undefined}
    {...props}
  />
));
CheckboxLabel.displayName = 'Checkbox.Label';
