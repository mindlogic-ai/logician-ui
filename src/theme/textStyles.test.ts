import { describe, expect, it } from 'vitest';

import { system, textStyles } from './index';

/**
 * The type floor. `html` is 14px (global.ts) and the scale is em/rem-relative,
 * so a size labelled "10px" can render 8.75px. Resolve each breakpoint of the
 * smallest tiers against that root and hold them at 11px or more.
 */
const ROOT_PX = 14;

/** px for a CSS length/`max()` of lengths, with em and rem at `ROOT_PX`. */
const toPx = (value: string): number => {
  const max = /^max\((.+)\)$/.exec(value.trim());
  if (max) return Math.max(...max[1].split(',').map(toPx));
  const m = /^(-?[\d.]+)(px|r?em)$/.exec(value.trim());
  if (!m) throw new Error(`cannot resolve font size: ${value}`);
  const n = Number(m[1]);
  return m[2] === 'px' ? n : n * ROOT_PX;
};

const sizesOf = (name: keyof typeof textStyles) => {
  const fontSize = (textStyles[name].value as { fontSize: unknown }).fontSize;
  return typeof fontSize === 'string'
    ? { base: fontSize }
    : (fontSize as Record<string, string>);
};

describe('type floor at the 14px root', () => {
  it.each(['2xs', 'caption'] as const)(
    '%s renders at 11px or more at every breakpoint',
    (name) => {
      const tooSmall = Object.entries(sizesOf(name))
        .map(([bp, v]) => [bp, v, toPx(v)] as const)
        .filter(([, , px]) => px < 11);
      expect(tooSmall).toEqual([]);
    }
  );

  it('2xs is 11px on mobile and 12px from md', () => {
    expect(sizesOf('2xs')).toEqual({ base: '11px', md: '12px' });
  });

  it('caption keeps scaling with a larger ScaledContext', () => {
    // At a 16px context the em arm reaches the floor exactly; above it wins.
    const { base, md } = sizesOf('caption');
    expect(base).toMatch(/em\)$/);
    expect(md).toMatch(/em\)$/);
  });
});

describe('overline tracking', () => {
  const css = system.css({ textStyle: 'overline' }) as Record<string, unknown>;

  it('keeps the wide tracking for Latin eyebrows', () => {
    expect(css.letterSpacing).toBe('0.05em');
  });

  it('drops it for Korean, by the inherited language', () => {
    expect(css['&:lang(ko)']).toEqual({ letterSpacing: '0' });
  });
});
