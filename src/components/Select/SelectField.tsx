import { useEffect, useMemo, useRef, useState } from 'react';
import { createListCollection, Portal } from '@chakra-ui/react';

import { staggerProps } from '@/utils/staggerProps';

import { fieldPositioning } from './fieldPositioning';
import { Select } from './Select';
import { ghostContentStyles } from './Select.styles';
import { SelectFieldProps } from './Select.types';

// Chakra's Select.Root sets `sameWidth` through its own default `positioning`
// prop, which any explicit `positioning` replaces rather than merges with.
const SELECT_DEFAULT_POSITIONING = { sameWidth: true } as const;

/**
 * Single-select dropdown with the Logician design-system styling applied.
 * The ergonomic counterpart to `Input` — pass `options`, `value` and
 * `onChange` and it renders the full Select composition internally.
 *
 * For multi-select, grouped options or custom layouts, compose the `Select`
 * primitives directly.
 */
export function SelectField<T = string>({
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
  variant = 'outline',
  width = variant === 'ghost' ? 'auto' : 'full',
  stagger = false,
  positioning,
}: SelectFieldProps<T>) {
  const collection = useMemo(
    () =>
      createListCollection({
        items: options,
        itemToValue: (item) => String(item.value),
        itemToString: (item) => item.label,
        isItemDisabled: (item) => Boolean(item.disabled),
      }),
    [options]
  );

  // Close the menu once it detaches. `hideWhenDetached` only sets
  // `visibility: hidden` on the positioner, which drops the listbox's keyboard
  // focus (Chakra moves focus into it on open) and leaves an open, hidden
  // listbox that announces as expanded. Watching for that style and closing
  // keeps the open state honest; zag returns focus to the trigger with
  // `preventScroll`, so the page does not jump back. A caller that opts out of
  // `hideWhenDetached` never gets the style, so this never fires for them.
  const [open, setOpen] = useState(false);
  const positionerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = positionerRef.current;
    if (!open || !el) return;
    // React to the visible -> hidden transition only. A `hidden` left over from
    // an earlier detach must not close a menu that was just reopened; the first
    // placement clears it when the trigger is in view.
    let wasHidden = el.style.visibility === 'hidden';
    const observer = new MutationObserver(() => {
      const hidden = el.style.visibility === 'hidden';
      if (hidden && !wasHidden) setOpen(false);
      wasHidden = hidden;
    });
    observer.observe(el, { attributes: true, attributeFilter: ['style'] });
    return () => {
      observer.disconnect();
      // zag leaves these on the positioner when the menu closes detached.
      el.style.removeProperty('visibility');
      el.style.removeProperty('pointer-events');
    };
  }, [open]);

  const toKeys = (val: T | null | undefined) =>
    val === null || val === undefined ? [] : [String(val)];

  return (
    <Select.Root
      collection={collection}
      positioning={fieldPositioning(positioning, SELECT_DEFAULT_POSITIONING)}
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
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
    >
      <Select.HiddenSelect />
      {/* The label part is what the trigger's `aria-labelledby` points at, and
          Chakra emits that reference whether or not the part is rendered. Leave
          it out and the reference dangles, so the trigger resolves to no name —
          a "button" to a screen reader, whatever the selected option says
          (KWCAG 5.3.4.1 레이블 제공). So it is always rendered: visibly when the
          field has a label, hidden when the name lives elsewhere on screen. */}
      {label != null ? (
        <Select.Label>{label}</Select.Label>
      ) : (
        (ariaLabel ?? placeholder) && (
          <Select.Label srOnly>{ariaLabel ?? placeholder}</Select.Label>
        )
      )}
      <Select.Control>
        <Select.Trigger variant={variant}>
          <Select.ValueText placeholder={placeholder} />
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Portal>
        <Select.Positioner ref={positionerRef}>
          <Select.Content
            css={variant === 'ghost' ? ghostContentStyles : undefined}
          >
            {options.map((option, index) => (
              <Select.Item
                item={option}
                key={String(option.value)}
                {...(stagger ? staggerProps(index) : {})}
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  );
}
