# Component Development Guide

This guide covers patterns and conventions for creating components in the Logician UI design system.

## Component Structure

Each component follows a consistent file structure:

```
ComponentName/
├── ComponentName.tsx          # Main component implementation
├── ComponentName.types.ts     # TypeScript type definitions
├── ComponentName.styles.ts    # Style variants (optional)
├── ComponentName.stories.tsx  # Storybook documentation
└── index.tsx                  # Public exports
```

## Component Implementation Patterns

### 1. Basic Component Template

```tsx
// ComponentName.tsx
import { forwardRef } from 'react';
import { ComponentName as ChakraComponentName } from '@chakra-ui/react';

import { ComponentNameProps } from './ComponentName.types';

export const ComponentName = forwardRef(
  ({ variant = 'default', ...rest }: ComponentNameProps, ref) => {
    return <ChakraComponentName ref={ref} {...rest} />;
  }
);

ComponentName.displayName = 'ComponentName';
```

### 2. Type Definition Pattern

```tsx
// ComponentName.types.ts
import { ComponentNameProps as ChakraComponentNameProps } from '@chakra-ui/react';

export type ComponentNameVariant = 'primary' | 'secondary' | 'tertiary';

export type ComponentNameProps = Omit<ChakraComponentNameProps, 'variant'> & {
  variant?: ComponentNameVariant;
  // Add custom props here
};
```

**Key patterns:**

- Extend Chakra UI component props using `Omit<>` to override specific props
- Define custom variant types when overriding Chakra's variant system
- Export all types for external use

### 3. Style Variants Pattern

```tsx
// ComponentName.styles.ts
import { ComponentNameProps } from './ComponentName.types';

export const variantStyles: Record<
  ComponentNameVariant,
  Partial<ComponentNameProps>
> = {
  primary: {
    bg: 'primary.main',
    color: 'fg.onPrimary',
    _hover: { bg: 'primary.hover' },
    _active: { bg: 'primary.active' },
  },
  secondary: {
    bg: 'bg.surface',
    borderColor: 'border.default',
    color: 'fg.default',
    _hover: { bg: 'primary.wash' },
  },
};
```

**Best practices:**

- Use theme tokens (semantic tokens preferred)
- Define all interactive states (`_hover`, `_focus`, `_disabled`, `_active`)
- Keep styles type-safe with `Partial<ComponentNameProps>`

### 4. Export Pattern

```tsx
// index.tsx
export { ComponentName } from './ComponentName';
export { variantStyles } from './ComponentName.styles'; // if applicable
export type { ComponentNameProps } from './ComponentName.types';
```

Then add to `src/index.ts`:

```tsx
export * from './components/ComponentName';
```

## Required Patterns

### forwardRef Usage

**Always use `forwardRef`** for components that might need ref access:

```tsx
export const Component = forwardRef((props: ComponentProps, ref) => {
  return <ChakraComponent ref={ref} {...props} />;
});

Component.displayName = 'Component';
```

**Why:**

- Enables ref forwarding for DOM manipulation
- Required for Chakra UI integration
- Supports form libraries (React Hook Form, Formik)
- Better for accessibility tools

### Theme Integration

Access theme values using hooks:

```tsx
import { useTheme, useToken } from '@chakra-ui/react';

const Component = () => {
  const theme = useTheme();
  const primaryColor = useToken(
    'colors',
    theme.semanticTokens.colors.primary.main
  );

  // Use semantic tokens when available
  const borderColor = theme.semanticTokens.colors.primary.main;
};
```

**Semantic tokens to use:**

- `primary.main` / `primary.wash` / `primary.selected` - primary (BAZE black) fill, hover wash, selected row — see src/theme/SemanticTokens.mdx
- `danger.{bg,border,fg,solid,onSolid}` (and success/warning/info) - status states. `danger.main` is a deprecated 4.x alias
- `bg.*` / `fg.*` / `border.*` - Neutral surfaces, text, and borders that **flip with
  color mode**. Components never read raw scales (5.0 has no `gray` scale at all) — use these so components work in dark mode
  (see `src/theme/claude.md` → Color System — BAZE).

### Common Style Patterns

#### Focus States

```tsx
import { focusRing } from '@/utils/focusRing';
_focusVisible = { focusRing }; // inner bg.canvas band + outer focus.ring
```

Rows packed into a list or a sideways-scrolling row use the inset variant
(`FOCUS_RING_INSET_SHADOW`), because the outer ring is clipped there.

A consumer's `_focusVisible` prop replaces the component's whole focus object,
ring included. Merge the consumer's `css` prop after your own styles (see
IconButton's `cssList`), and tell consumers in the usage page to add focus
styles under `css: { '&:focus-visible': … }`.

#### Disabled / Read-Only States

```tsx
import { disabledControl, disabledText } from '@/utils/disabledControl';
_disabled = { disabledControl }; // fixed disabled.* colours — never opacity
```

#### Hover States

```tsx
_hover={{ borderColor: 'border.strong' }}
```

## Form Components

### Input Components

For input-like components:

```tsx
import { useRef, useState, useEffect } from 'react';

const Input = forwardRef((props, ref) => {
  const [value, setValue] = useState(props.value);

  // Handle IME composition (Korean, Japanese, Chinese input)
  const isComposing = useRef(false);

  const handleCompositionStart = (e) => {
    isComposing.current = true;
  };

  const handleCompositionEnd = (e) => {
    isComposing.current = false;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && isComposing.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
  };

  return (
    <ChakraInput
      ref={ref}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      borderColor="border.control"
      {...props}
    />
  );
});
```

**Key considerations:**

- Handle IME composition for international input
- Support controlled/uncontrolled modes
- Include focus, error, and disabled states
- Use Chakra's input props (`errorBorderColor`, `focusBorderColor`)

### Creating Synthetic Events

When modifying input values programmatically (for Formik compatibility):

```tsx
const createSyntheticEvent = (
  originalEvent: React.ChangeEvent<HTMLInputElement>,
  newValue: string
) => {
  const nativeEvent = Object.create(originalEvent.nativeEvent);
  const newTarget = {
    ...originalEvent.target,
    value: newValue,
    name: originalEvent.target.name,
  };

  return {
    ...originalEvent,
    nativeEvent,
    target: newTarget,
    currentTarget: newTarget,
  } as React.ChangeEvent<HTMLInputElement>;
};
```

## Control sizes

Every control that takes `size` resolves it through **one** table,
`controlSizes` in `src/theme/controlSizes.ts` — height token, textStyle, icon
size, inline padding (action vs field ramp) and `CONTROL_RADIUS`. `Button` is
the reference. Recipe-driven controls get it from `src/theme/recipes/controls.ts`;
components with their own maps (SegmentedControl, interactive Tag, the date
pickers, MonthPicker) call `getControlSize(size)`.

- Never add a per-component height / font-size map. Read the scale.
- Control type must be the textStyle of the size, not a fixed `fontSize`:
  inside a `ScaledContext` the sizes tokens are em and resolve against the
  control's own type, so a different type means a different height.
- Overriding a Chakra **slot** recipe: pass the full anatomy
  (`selectAnatomy.keys()` from `@chakra-ui/react/anatomy`), never a partial
  `slots` list — Chakra merges arrays by index and drops slots.
- Keep `size` responsive (`ConditionalValue<…>`) where Chakra allowed it, and
  resolve the scale per breakpoint — never collapse an object/array to `md`.
  A composed sub-part with its own recipe type (e.g. `TagLabel` in an
  interactive Tag) must inherit the control's type, not keep the badge's.
- `src/theme/controlSizes.test.ts` fails if a control stops resolving to the
  scale; the Storybook page **Foundations / Control sizes** measures it live.

## Component Props Best Practices

### Default Values

Provide sensible defaults:

```tsx
const Button = ({ variant = 'secondary', size = 'md', ...rest }) => {
  // secondary is safer default than primary
  // md is most common size
};
```

### Prop Spreading

Always spread props at the end:

```tsx
<ChakraComponent
  // Your custom props first
  variant={variant}
  borderColor="border.control"
  // Then spread remaining props
  {...rest}
/>
```

### Custom Props vs Chakra Props

Prefer Chakra's built-in props when available:

- ✅ Use `isDisabled` instead of `disabled`
- ✅ Use `isReadOnly` instead of `readonly`
- ✅ Use `isInvalid` for error states
- ✅ Use Chakra's style props (`bg`, `color`, `borderColor`, etc.)

## Accessibility

### Required Attributes

- Set `displayName` on all forwardRef components
- Use semantic HTML elements
- Include ARIA labels where needed
- Support keyboard navigation
- Maintain proper focus management

### Example:

```tsx
<Button aria-label="Close dialog" onClick={onClose} tabIndex={0}>
  Close
</Button>
```

## Path Aliases

Use path aliases for imports:

```tsx
// ✅ Good
import { formatNumber } from '@/utils/formatNumber';
import { useCustomHook } from '@/hooks/useCustomHook';
import theme from '@/theme/index';

// ❌ Avoid
import { formatNumber } from '../../utils/formatNumber';
```

Available aliases:

- `@/components/*`
- `@/utils/*`
- `@/hooks/*`
- `@/theme/*`
- `@/translations/*`

## Storybook Stories

See `.storybook/claude.md` for Storybook-specific patterns.

## Common Pitfalls

1. **Forgetting forwardRef**: Always use it for components wrapping DOM elements
2. **Not setting displayName**: Required for React DevTools
3. **Hardcoded / non-flipping colors**: Use theme tokens instead — and for neutrals use the
   flipping `bg.*`/`fg.*`/`border.*` tokens, not raw scales or `white` (which stay stuck in
   light mode under `.dark`)
4. **Missing focus states**: Required for accessibility
5. **Props in wrong order**: Custom props before spread
6. **Not handling IME**: Important for international users
7. **Missing type exports**: Export all custom types
8. **Inconsistent variants**: Follow existing variant naming

## Component Categories

When adding to `src/index.ts`, follow these categories:

- **Core Components**: Button, Card, Badge, Tag
- **Form Components**: Input, Select, Checkbox, Radio
- **Navigation**: Breadcrumb, Pagination, Menu, Tabs, NavList
- **Feedback**: Alert, Toast, Modal, Tooltip
- **Data Display**: Table, Avatar, Typography, Code
- **File Components**: FileInput, FileItem, FileList
- **Icon Components**: Icon, IconButton
- **Loading Components**: Loaders, Spinner, Progress

## Design polish checklist (component changes)

FactChat's polish checklist lives in factchat-nextjs `docs/design-laws.md`
(24 items from three staging audit rounds, December 2026). These are the items
a component owns, so a component change meets them before it ships:

- [ ] **Touch target**: an icon-only or small control has a 44px hit area under
      `pointer: coarse` without growing what it draws (`iconButtonHitArea`,
      `ICON_BUTTON_MIN_HIT`; rows declare their gap with `iconButtonRow(gap)`).
      Other small controls use the shared `touchHitArea` from
      `src/utils/touchHitArea.ts` (Tag remove, Toast close), or
      `unlabelledControlHitArea` for Checkbox / Radio / Switch without a
      visible label.
- [ ] **Focus ring**: `focusRing` on `:focus-visible` only, or the inset variant
      in packed rows. Nothing in the component sets `boxShadow: 'none'` on focus.
- [ ] **Reveal on focus**: anything shown on hover is also shown on
      `:focus-visible`.
- [ ] **Labels**: a button label does not wrap at its smallest documented
      width; truncation, if any, is documented in the usage page.
- [ ] **Padding**: pills, badges and highlights keep horizontal padding; text
      never touches the edge.
- [ ] **Contrast**: text 4.5:1, non-text graphics 3:1, in light and dark mode.
      Only disabled colours may be fainter.
- [ ] **Colour is not the only signal**: a state also changes an icon, a label
      or a shape.
- [ ] **Motion**: durations and curves from `src/theme/motion.ts`; enters on
      `base`, exits about half, ease-out, nothing over 300ms for product UI;
      hover scale at most 1.02.
- [ ] **Sizes inside `css`**: raw sizes keys (`'6'`) do not resolve inside a
      `css` object; use `var(--chakra-sizes-6)`.

## Testing Checklist

Before considering a component complete:

- [ ] Component uses forwardRef
- [ ] displayName is set
- [ ] All types are exported
- [ ] Props extend Chakra props properly
- [ ] Default values are sensible
- [ ] Focus states are defined
- [ ] Disabled states work correctly
- [ ] Hover states are visible
- [ ] Theme tokens are used (no hardcoded colors)
- [ ] Neutral colors use flipping `bg.*`/`fg.*`/`border.*` tokens; verified in dark mode
- [ ] Storybook story is created
- [ ] Component is exported from src/index.ts
- [ ] Works with keyboard navigation
- [ ] Supports responsive props (if applicable)
- [ ] IME composition handled (for input components)
