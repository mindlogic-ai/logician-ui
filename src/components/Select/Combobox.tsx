import { forwardRef } from 'react';
import { Combobox as ChakraCombobox } from '@chakra-ui/react';

import { useTranslate } from '@/hooks/useTranslate';
import { noZoomOnFocus } from '@/theme/formControls';
import { mergeCss } from '@/utils/mergeCss';

import { CloseIcon } from '../Icon';
import { growFromTrigger } from '../Menu/Menu.styles';
import {
  comboboxClearTriggerStyles,
  contentStyles,
  inputStyles,
  itemStyles,
} from './Select.styles';

const Input = forwardRef<HTMLInputElement, ChakraCombobox.InputProps>(
  function ComboboxInput({ css, ...props }, ref) {
    return (
      <ChakraCombobox.Input
        ref={ref}
        {...props}
        // The one typeable listbox: unlike Select's button trigger, iOS Safari
        // zooms toward this input when its text is under 16px.
        css={mergeCss(noZoomOnFocus, inputStyles, css)}
      />
    );
  }
);

const Content = forwardRef<HTMLDivElement, ChakraCombobox.ContentProps>(
  function ComboboxContent({ css, ...props }, ref) {
    return (
      <ChakraCombobox.Content
        ref={ref}
        // Chakra gives this one `animationDuration: 0s` on close — the list
        // vanishes mid-keystroke with no exit at all. Same policy as Select.
        animationStyle="presence-anchored"
        {...props}
        // Grows out of the input it opens under, like Menu — see
        // `growFromTrigger`.
        css={mergeCss(contentStyles, growFromTrigger, css)}
      />
    );
  }
);

const Item = forwardRef<HTMLDivElement, ChakraCombobox.ItemProps>(
  function ComboboxItem({ css, ...props }, ref) {
    return (
      <ChakraCombobox.Item
        ref={ref}
        {...props}
        css={mergeCss(itemStyles, css)}
      />
    );
  }
);

/** Same × as `Select.ClearTrigger`; see there. */
const ClearTrigger = forwardRef<
  HTMLButtonElement,
  ChakraCombobox.ClearTriggerProps
>(function ComboboxClearTrigger({ css, children, ...props }, ref) {
  const translate = useTranslate();
  return (
    <ChakraCombobox.ClearTrigger
      ref={ref}
      aria-label={translate('clear_selection') as string}
      {...props}
      css={mergeCss(comboboxClearTriggerStyles, css)}
    >
      {children ?? <CloseIcon aria-hidden />}
    </ChakraCombobox.ClearTrigger>
  );
});

/**
 * Compound Combobox primitives — Chakra's `Combobox` namespace with the
 * Logician design-system styling baked into the visual parts (`Input`,
 * `Content`, `Item`, `ClearTrigger`). Use these directly for full compositional control;
 * use `ComboboxField` for the common single-select case.
 */
export const Combobox = {
  Root: ChakraCombobox.Root,
  PropsProvider: ChakraCombobox.PropsProvider,
  Context: ChakraCombobox.Context,
  Label: ChakraCombobox.Label,
  Control: ChakraCombobox.Control,
  Input,
  Trigger: ChakraCombobox.Trigger,
  IndicatorGroup: ChakraCombobox.IndicatorGroup,
  ClearTrigger,
  Positioner: ChakraCombobox.Positioner,
  Content,
  Empty: ChakraCombobox.Empty,
  ItemGroup: ChakraCombobox.ItemGroup,
  ItemGroupLabel: ChakraCombobox.ItemGroupLabel,
  Item,
  ItemText: ChakraCombobox.ItemText,
  ItemIndicator: ChakraCombobox.ItemIndicator,
  ItemContext: ChakraCombobox.ItemContext,
};
