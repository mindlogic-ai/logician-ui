import { Portal, useFilter, useListCollection } from '@chakra-ui/react';

import { useTranslate } from '@/hooks/useTranslate';

import { Combobox } from './Combobox';
import { fieldPositioning } from './fieldPositioning';
import { ComboboxFieldProps, SelectOption } from './Select.types';

/**
 * Single-select combobox — a Select with a typeable, filterable input.
 * The ergonomic counterpart to `Input` for searchable option lists; pass
 * `options`, `value` and `onChange` and it renders the full composition
 * internally.
 *
 * For grouped options or custom layouts, compose the `Combobox` primitives
 * directly.
 */
export function ComboboxField<T = string>({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  label,
  ariaLabel,
  size = 'md',
  invalid,
  disabled,
  readOnly,
  required,
  name,
  width = 'full',
  emptyText,
  positioning,
}: ComboboxFieldProps<T>) {
  // The empty-list message follows LogicianProvider's language (Korean
  // outside a provider), like every other built-in string.
  const translate = useTranslate();
  const { contains } = useFilter({ sensitivity: 'base' });
  const { collection, filter } = useListCollection<SelectOption<T>>({
    initialItems: options,
    filter: contains,
    itemToValue: (item) => String(item.value),
    itemToString: (item) => item.label,
    isItemDisabled: (item) => Boolean(item.disabled),
  });

  const toKeys = (val: T | null | undefined) =>
    val === null || val === undefined ? [] : [String(val)];

  return (
    <Combobox.Root
      collection={collection}
      positioning={fieldPositioning(positioning)}
      size={size}
      width={width}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      value={value === undefined ? undefined : toKeys(value)}
      defaultValue={
        defaultValue === undefined ? undefined : toKeys(defaultValue)
      }
      onValueChange={(details) => {
        const selected = details.items[0];
        onChange?.(selected ? selected.value : null);
      }}
      onInputValueChange={(details) => filter(details.inputValue)}
    >
      {/* Same as `SelectField`: the label part is the target of the input's
          `aria-labelledby`, so omitting it leaves the control unnamed rather
          than unlabelled (KWCAG 5.3.4.1 레이블 제공). */}
      {label != null ? (
        <Combobox.Label>{label}</Combobox.Label>
      ) : (
        (ariaLabel ?? placeholder) && (
          <Combobox.Label srOnly>{ariaLabel ?? placeholder}</Combobox.Label>
        )
      )}
      <Combobox.Control>
        <Combobox.Input placeholder={placeholder} />
        <Combobox.IndicatorGroup>
          <Combobox.ClearTrigger />
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content>
            <Combobox.Empty>
              {emptyText ?? translate('no_results')}
            </Combobox.Empty>
            {collection.items.map((item) => (
              <Combobox.Item item={item} key={String(item.value)}>
                <Combobox.ItemText>{item.label}</Combobox.ItemText>
                <Combobox.ItemIndicator />
              </Combobox.Item>
            ))}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  );
}
