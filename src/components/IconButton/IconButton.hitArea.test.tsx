import { ChakraProvider, HStack } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { TrashIcon } from '../Icon';
import { IconButton } from './IconButton';

/**
 * The 44px touch target is a centred `::before`, inside `@media (pointer:
 * coarse)`. jsdom cannot lay out or hit-test, so these tests read the CSS
 * Chakra emitted for the rendered button; the hit-testing itself was checked
 * in Chromium with touch emulation (see the PR).
 */
const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

/** Every CSS rule in the document, flattened out of media/layer blocks. */
const allRules = (): CSSRule[] => {
  const out: CSSRule[] = [];
  const walk = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      out.push(rule);
      if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) {
        walk((rule as CSSGroupingRule).cssRules);
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    walk(sheet.cssRules);
  }
  return out;
};

/** Style rules for `el`'s classes whose selector contains `fragment`. */
const rulesFor = (el: HTMLElement, fragment: string) => {
  const classes = Array.from(el.classList);
  return allRules().filter(
    (r): r is CSSStyleRule =>
      r instanceof CSSStyleRule &&
      r.selectorText.includes(fragment) &&
      classes.some((c) => r.selectorText.includes(`.${c}`))
  );
};

const inCoarseMedia = (rule: CSSRule) => {
  for (let p = rule.parentRule; p; p = p.parentRule) {
    if (p instanceof CSSMediaRule && p.conditionText.includes('coarse')) {
      return true;
    }
  }
  return false;
};

describe('IconButton touch hit area', () => {
  it('adds a centred 44px ::before, on coarse pointers only', () => {
    wrap(
      <IconButton aria-label="삭제" size="sm">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '삭제' });
    const before = rulesFor(button, '::before').filter(
      (r) => !r.selectorText.includes('+')
    );

    expect(before.length).toBeGreaterThan(0);
    expect(before.every(inCoarseMedia)).toBe(true);
    const style = before[0].style;
    expect(style.getPropertyValue('position')).toBe('absolute');
    expect(style.getPropertyValue('content')).toMatch(/""|''/);
    expect(style.cssText).toContain('min(0px, calc((100% - 44px) / 2))');
  });

  it('does not reach back over a control right before it', () => {
    wrap(
      <HStack gap={1}>
        <IconButton aria-label="수정" size="sm">
          <TrashIcon />
        </IconButton>
        <IconButton aria-label="삭제" size="sm" isDestructive>
          <TrashIcon />
        </IconButton>
      </HStack>
    );
    const second = screen.getByRole('button', { name: '삭제' });
    const sibling = rulesFor(second, '::before').filter((r) =>
      r.selectorText.includes('+')
    );

    expect(sibling.length).toBeGreaterThan(0);
    expect(sibling.every(inCoarseMedia)).toBe(true);
    // The neighbour is matched by element/role, not by this button's own
    // class: 수정 (ghost) and 삭제 (destructive) have different classes.
    const [ownClass] = Array.from(second.classList).filter((c) =>
      sibling[0].selectorText.includes(`.${c}`)
    );
    const [neighbour] = sibling[0].selectorText.split('+');
    expect(neighbour).toMatch(/button/);
    expect(neighbour).not.toContain(`.${ownClass}`);
    expect(sibling[0].style.cssText).toMatch(/inset-inline-start:\s*0/);
  });

  it('keeps the ink size the call site chose', () => {
    wrap(
      <IconButton aria-label="삭제" size="sm">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '삭제' });
    // No min-width/height or padding is added to the button itself.
    const own = rulesFor(button, '').filter(
      (r) => !r.selectorText.includes('::before') && inCoarseMedia(r)
    );
    expect(own).toHaveLength(0);
  });

  it('a call-site css can still turn it off', () => {
    wrap(
      <IconButton
        aria-label="닫기"
        css={{
          '@media (pointer: coarse)': { '&::before': { display: 'none' } },
        }}
      >
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '닫기' });
    const hidden = rulesFor(button, '::before').filter(
      (r) => r.style.getPropertyValue('display') === 'none'
    );
    expect(hidden.length).toBeGreaterThan(0);
  });
});
