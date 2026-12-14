import type { SelectRootProps } from '@chakra-ui/react';

/** The root's `positioning` option, as Chakra types it (it does not export the name). */
export type FieldPositioning = NonNullable<SelectRootProps['positioning']>;

/**
 * Default `positioning` for `SelectField` and `ComboboxField`, whose menus are
 * portalled to `<body>`. The menu follows its trigger, so when the trigger
 * scrolls out of its scroll container — e.g. under a fixed app header — the
 * open menu keeps floating over the header, attached to nothing visible
 * (FactChat `/dashboard/help` FAQ category filter, design-laws audit
 * 2026-12-14). `hideWhenDetached` hides it while the trigger is clipped by a
 * scroll container and shows it again when the trigger comes back.
 */
const FIELD_POSITIONING: FieldPositioning = { hideWhenDetached: true };

/** Merges a caller's `positioning` over the field default. */
export const fieldPositioning = (
  positioning?: FieldPositioning
): FieldPositioning => ({ ...FIELD_POSITIONING, ...positioning });
