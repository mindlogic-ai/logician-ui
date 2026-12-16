import { forwardRef } from 'react';
import { Switch as ChakraSwitch } from '@chakra-ui/react';

export const SwitchLabel = forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<typeof ChakraSwitch.Label>
>((props, ref) => (
  <ChakraSwitch.Label
    ref={ref}
    cursor="inherit"
    // See Checkbox.Label: a screen-reader-only label leaves the control to
    // take the touch area.
    data-sr-only={props.srOnly ? '' : undefined}
    {...props}
  />
));
SwitchLabel.displayName = 'Switch.Label';
