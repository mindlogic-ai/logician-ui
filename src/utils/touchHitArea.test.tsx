import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '../components/Checkbox';
import { Tag, TagCloseButton } from '../components/Tag';
import { system } from '../theme';
import { touchHitArea, unlabelledControlHitArea } from './touchHitArea';

/**
 * The shared 44px touch area (IconButton's, generalised). jsdom cannot
 * hit-test, so these read the CSS Chakra emits; IconButton.hitArea.test.tsx
 * covers the IconButton specifics (neighbours, caps, opt-outs).
 */
const COARSE = '@media (pointer: coarse)';
type Css = Record<string, Record<string, unknown>>;

const allRules = (): CSSRule[] => {
  const out: CSSRule[] = [];
  const walk = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      out.push(rule);
      if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules)
        walk((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
  return out;
};

describe('touchHitArea', () => {
  it('is a centred ::before on coarse pointers only, inert when disabled', () => {
    const css = system.css(touchHitArea) as Css;
    expect(Object.keys(css)).toEqual([COARSE]);
    const before = css[COARSE]['&::before'] as Record<string, string>;
    expect(before.position).toBe('absolute');
    expect(before.insetBlock).toContain('min(0px, calc((100% - 44px) / 2))');
    expect(
      css[COARSE][
        '&:is(:disabled, [aria-disabled="true"], [data-disabled])::before'
      ]
    ).toEqual({ pointerEvents: 'none' });
  });

  it('applies to TagCloseButton without changing its drawn size', () => {
    render(
      <ChakraProvider value={system}>
        <Tag>
          필터
          <TagCloseButton aria-label="필터 제거" />
        </Tag>
      </ChakraProvider>
    );
    const button = screen.getByRole('button', { name: '필터 제거' });
    const classes = Array.from(button.classList);
    const before = allRules().filter(
      (r): r is CSSStyleRule =>
        r instanceof CSSStyleRule &&
        r.selectorText.includes('::before') &&
        r.style.getPropertyValue('position') === 'absolute' &&
        classes.some((c) => r.selectorText.includes(`.${c}`))
    );
    expect(before).toHaveLength(1);
    let media = before[0].parentRule;
    while (media && !(media instanceof CSSMediaRule)) media = media.parentRule;
    expect((media as CSSMediaRule | null)?.conditionText).toContain('coarse');
  });
});

describe('unlabelledControlHitArea', () => {
  it('a screen-reader-only label is marked, a visible one is not', () => {
    render(
      <ChakraProvider value={system}>
        <Checkbox>
          <Checkbox.Control />
          <Checkbox.Label srOnly>행 선택</Checkbox.Label>
        </Checkbox>
        <Checkbox>
          <Checkbox.Control />
          <Checkbox.Label>보이는 라벨</Checkbox.Label>
        </Checkbox>
      </ChakraProvider>
    );
    expect(screen.getByText('행 선택').hasAttribute('data-sr-only')).toBe(true);
    expect(screen.getByText('보이는 라벨').hasAttribute('data-sr-only')).toBe(
      false
    );
  });

  it('only matches a control whose root has no label part', () => {
    const css = system.css(unlabelledControlHitArea) as Css;
    const [selector, rules] = Object.entries(css[COARSE])[0] as [
      string,
      Record<string, unknown>,
    ];
    expect(selector).toBe(
      '*:not(:has(> [data-part="label"]:not([data-sr-only]), > [data-part="item-text"]:not([data-sr-only]))) > &'
    );
    expect(rules['&::before']).toMatchObject({ position: 'absolute' });
  });
});
