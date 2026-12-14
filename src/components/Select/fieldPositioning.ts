import type { PositioningOptions } from '@chakra-ui/react';

/**
 * Default `positioning` for `SelectField` and `ComboboxField`, whose menus are
 * portalled to `<body>`. Without `hideWhenDetached`, scrolling the page with a
 * menu open leaves the menu clamped inside the viewport after its trigger has
 * scrolled away — pinned over the app header, attached to nothing (FactChat
 * `/dashboard/help` FAQ category filter, design-laws audit 2026-12-14).
 */
export const FIELD_POSITIONING: PositioningOptions = { hideWhenDetached: true };
