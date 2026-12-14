import type { ReactNode } from 'react';
import type { PositioningOptions } from '@chakra-ui/react';

export type SelectSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * `outline` (default) — the bordered trigger shared with Input and Textarea.
 * `ghost` — no border at rest, shown on hover/focus; for dense settings rows.
 */
export type SelectVariant = 'outline' | 'ghost';

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

interface FieldBaseProps<T> {
  /** Options rendered in the dropdown. */
  options: SelectOption<T>[];
  /** Controlled selected value. */
  value?: T | null;
  /** Initial value for uncontrolled usage. */
  defaultValue?: T | null;
  /** Called with the selected value, or `null` when the selection is cleared. */
  onChange?: (value: T | null) => void;
  placeholder?: string;
  /** Optional label rendered above the control. */
  label?: ReactNode;
  /**
   * Accessible name for the trigger when no visible `label` is rendered — a
   * field labelled by a table column header, a `FieldRow`, or the sentence
   * around it.
   *
   * Without one of `label` / `ariaLabel` / `placeholder` the trigger has **no
   * accessible name at all**: the composition points `aria-labelledby` at a
   * label part that is not rendered, the reference dangles, and the control
   * announces as a bare "button" however much text it shows (KWCAG 2.1
   * 5.3.4.1 레이블 제공, axe `button-name`).
   *
   * Rendered as a visually hidden label rather than an `aria-label` so the name
   * is in the server-rendered markup — an attribute applied after hydration
   * leaves a window in which the control is nameless.
   */
  ariaLabel?: string;
  size?: SelectSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  width?: string | number;
  /**
   * Floating-menu placement, passed to the root's `positioning`. Merged over
   * the field default `{ hideWhenDetached: true }`.
   *
   * The menu is portalled to `<body>`, so when the page scrolls with it open
   * and the trigger leaves the viewport, floating-ui keeps clamping the menu
   * inside the viewport — it ends up pinned over the app header, detached
   * from anything. `hideWhenDetached` hides it once the trigger is out of view
   * and shows it again when the trigger scrolls back. Pass
   * `{ hideWhenDetached: false }` to opt out.
   */
  positioning?: PositioningOptions;
}

export interface SelectFieldProps<T = string> extends FieldBaseProps<T> {
  /**
   * Trigger look. `ghost` drops the resting border and sizes the field to its
   * content (`width` defaults to `auto` instead of `full`).
   */
  variant?: SelectVariant;
  /**
   * Deal the options in one after another when the list opens.
   *
   * Deliberately absent from `ComboboxField`, which is the same list behind a
   * filter: its options remount on every keystroke, so each character typed
   * would re-deal the results the reader is trying to read.
   */
  stagger?: boolean;
}

export interface ComboboxFieldProps<T = string> extends FieldBaseProps<T> {
  /** Content shown when no option matches the typed query. */
  emptyText?: ReactNode;
}
