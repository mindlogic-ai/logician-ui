import type { TextProps } from '@chakra-ui/react';

type FontSize = TextProps['fontSize'];

/** Chakra's breakpoint order; an array value is read in this order. */
const BREAKPOINTS = ['base', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

/**
 * The breakpoints where the Logician text styles change size (every tier is
 * `{ base, md }`, see `theme/index.ts`).
 */
const STYLE_STEPS = ['md'] as const;

/**
 * Lets an explicit `fontSize` win over a responsive `textStyle` without
 * dropping the rest of the style.
 *
 * Chakra merges a plain prop over the text style's `base` value only. The
 * style's own `md` size sits in a media query and still applies, so
 * `<H1 textStyle="h1" fontSize="20px">` rendered 20px on a phone and 48px on
 * a desktop. The Typography components used to drop the text style whenever
 * `fontSize` was passed, which lost its line height, tracking and weight too.
 *
 * This repeats the caller's size at every step the text style defines, unless
 * the caller set that step: `'20px'` → `{ base: '20px', md: '20px' }`,
 * `{ base: '1em', lg: '2em' }` → `{ base: '1em', md: '1em', lg: '2em' }`. A
 * caller who sets no breakpoint at or below a step (`{ lg: '2em' }`) keeps the
 * text style's own size there.
 */
export function pinFontSize(fontSize: FontSize): FontSize {
  if (fontSize === undefined || fontSize === null) return fontSize;

  if (Array.isArray(fontSize)) {
    const out = [...fontSize];
    for (const step of STYLE_STEPS) {
      const at = BREAKPOINTS.indexOf(step);
      if (out[at] !== undefined && out[at] !== null) continue;
      for (let i = Math.min(at, out.length) - 1; i >= 0; i -= 1) {
        if (out[i] !== undefined && out[i] !== null) {
          out[at] = out[i];
          break;
        }
      }
    }
    return out as FontSize;
  }

  if (typeof fontSize === 'object') {
    const out: Record<string, unknown> = { ...fontSize };
    for (const step of STYLE_STEPS) {
      if (out[step] !== undefined) continue;
      const lower = BREAKPOINTS.slice(0, BREAKPOINTS.indexOf(step))
        .reverse()
        .find((bp) => out[bp] !== undefined);
      if (lower) out[step] = out[lower];
    }
    return out as FontSize;
  }

  const pinned: Record<string, unknown> = { base: fontSize };
  for (const step of STYLE_STEPS) pinned[step] = fontSize;
  return pinned as FontSize;
}
