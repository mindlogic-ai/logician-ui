import { defineGlobalStyles } from '@chakra-ui/react';

import { inter, noto, pretendard } from './font';

/**
 * Global styles for the design system.
 *
 * Colors come from the BAZE semantic tokens (see ./colors.ts); nothing here
 * hardcodes a palette value except the Chakra body fallbacks below, which
 * mirror `fg.default` / `bg.canvas` for the default (ink) scheme.
 *
 * @see ./colors.ts for full color palette documentation
 */
export const globalCss = defineGlobalStyles({
  // Body fallbacks for Chakra's legacy body vars — point at the live tokens so
  // they follow the theme (and high contrast) instead of a literal.
  ':root': {
    '--chakra-colors-chakra-body-text': 'var(--chakra-colors-fg-default)',
    '--chakra-colors-chakra-body-bg': 'var(--chakra-colors-bg-canvas)',
  },

  html: {
    height: 'var(--chakra-vh)',
    // Global base font size. The whole type/spacing scale is em-relative, so
    // this single value drives the app-wide baseline; surfaces that need a
    // different base (e.g. FactChat chat at 16px) opt in via <ScaledContext>.
    fontSize: 14,
    fontFamily: [
      pretendard.style.fontFamily,
      inter.style.fontFamily,
      noto.style.fontFamily,
    ].join(','),
    overflow: 'auto',
    fontSmooth: 'antialiased',
  },

  'html, body': {
    // Mode-aware primary text (neutral.11 light / off-white dark).
    color: 'fg.default',
  },

  // Korean breaks between 어절, not mid-word — but only Korean. Japanese and
  // Chinese have no spaces, so `keep-all` turns a whole sentence into one
  // unbreakable run that overflows its box. Set once on <html> by language
  // and let it inherit (`word-break` is inherited), so a component that asks
  // for `break-all` (emails, keys, file names) still gets it. The Typography
  // components used to hard-code `keep-all` on themselves, which left every
  // ja screen to undo it one call site at a time.
  'html:lang(ko)': {
    wordBreak: 'keep-all',
  },
  // Japanese wraps at phrase boundaries (文節) where the browser can find them
  // (Chromium 119+, ja only). Elsewhere the rule is skipped and ja keeps the
  // default `normal`, which breaks between characters — never `keep-all`.
  'html:lang(ja)': {
    '@supports (word-break: auto-phrase)': {
      wordBreak: 'auto-phrase',
    },
  },

  // Line breaking for short display text and prose. `balance` evens out the
  // lines of a heading so a two-line title does not strand one word; `pretty`
  // keeps a paragraph's last line from being a lone 어절/word. Both are
  // progressive: a browser without them keeps the default `wrap`, and an
  // element that sets `textWrap` itself still wins.
  'h1, h2, h3, h4, h5, h6': {
    textWrap: 'balance',
  },
  'p, li, figcaption': {
    textWrap: 'pretty',
  },

  // Placeholders read through `fg.placeholder` (4.5:1 on bg.surface and bg.muted,
  // HC 7:1),
  // lighter than Chakra's `fg.muted/80` (~6:1) so an empty field never reads
  // as a typed value (R30 2nd-round QA #8). Same selector as Chakra's rule so
  // this one replaces it. Select's empty value: Select.styles.ts.
  '*::placeholder, *[data-placeholder]': {
    color: 'fg.placeholder',
  },

  '#__next': {
    height: 'var(--chakra-vh)',
  },
  "body[data-lang='es']": {
    fontFamily: inter.style.fontFamily,
  },

  // Global scrollbar styling. Without this, scrollbars fall back to the raw
  // browser chrome — a bright, square, high-contrast track that stands out
  // badly in dark mode. A thin, transparent-track, rounded thumb (mode-aware
  // via the `neutral` steps) is unobtrusive in both modes. Components that opt out
  // (e.g. hidden scrollbars) still override locally.
  '*': {
    scrollbarWidth: 'thin',
    scrollbarColor: 'var(--chakra-colors-neutral-5) transparent',
  },
  '::-webkit-scrollbar': {
    width: '10px',
    height: '10px',
  },
  '::-webkit-scrollbar-track': {
    background: 'transparent',
  },
  '::-webkit-scrollbar-thumb': {
    backgroundColor: 'var(--chakra-colors-neutral-5)',
    borderRadius: '9999px',
    border: '2px solid transparent',
    backgroundClip: 'content-box',
  },
  '::-webkit-scrollbar-thumb:hover': {
    backgroundColor: 'var(--chakra-colors-neutral-6)',
  },
  '::-webkit-scrollbar-corner': {
    background: 'transparent',
  },
});

// Legacy export for backwards compatibility
export const global = globalCss;
