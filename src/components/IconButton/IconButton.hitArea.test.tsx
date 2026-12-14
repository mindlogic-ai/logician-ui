import { ChakraProvider, Flex, HStack } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { FileItem } from '../FileItem';
import { withRowHitCap } from '../FileItem/FileItem';
import { TrashIcon } from '../Icon';
import { NavList } from '../NavList';
import { IconButton } from './IconButton';
import { iconButtonHitLimit, iconButtonRow } from './IconButton.styles';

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

/** Rules for `el`'s own classes that set at least one custom property. */
const varRules = (el: HTMLElement, name: string) =>
  rulesFor(el, '').filter((r) => r.style.getPropertyValue(name) !== '');

describe('IconButton touch hit area', () => {
  it('adds a centred ::before capped by the inherited limits, on coarse pointers only', () => {
    wrap(
      <IconButton aria-label="삭제" size="sm">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '삭제' });
    const before = rulesFor(button, '::before').filter(
      (r) => r.style.getPropertyValue('position') === 'absolute'
    );

    expect(before).toHaveLength(1);
    expect(inCoarseMedia(before[0])).toBe(true);
    const css = before[0].style.cssText;
    expect(css).toMatch(/content:\s*(""|'')/);
    expect(css).toContain('min(0px, calc((100% - 44px) / 2))');
    for (const cap of [
      '--icon-button-hit-block',
      '--icon-button-hit-inline-start',
      '--icon-button-hit-inline-end',
    ]) {
      expect(css).toContain(`var(${cap}, 44px)`);
    }
  });

  it('reaches only half the declared gap toward a control before it, whatever its class', () => {
    wrap(
      <HStack {...iconButtonRow('4px')} data-testid="row">
        <IconButton aria-label="수정" size="sm">
          <TrashIcon />
        </IconButton>
        <IconButton aria-label="삭제" size="sm" isDestructive>
          <TrashIcon />
        </IconButton>
      </HStack>
    );
    const second = screen.getByRole('button', { name: '삭제' });
    const sibling = varRules(second, '--icon-button-hit-neighbour-start');

    // Right after a visible control, or after one or two hidden elements.
    expect(sibling).toHaveLength(3);
    expect(sibling.map((r) => r.selectorText.split('+').length)).toEqual(
      expect.arrayContaining([2, 3, 4])
    );
    for (const rule of sibling) {
      expect(inCoarseMedia(rule)).toBe(true);
      expect(
        rule.style.getPropertyValue('--icon-button-hit-neighbour-start').trim()
      ).toBe('calc(var(--icon-button-hit-gap, 0px) / 2 + 1px)');
      // 수정 (ghost) and 삭제 (destructive) have different classes, so the
      // neighbour must be matched by element/role, not by this button's class.
      const [neighbour] = rule.selectorText.split('+');
      expect(neighbour).toMatch(/button/);
      expect(neighbour).toMatch(/:not\(\[hidden\]\)/);
      for (const c of Array.from(second.classList)) {
        expect(neighbour).not.toContain(`.${c}`);
      }
    }
    // The ::before takes the tighter of the cap and the neighbour half-gap.
    const before = rulesFor(second, '::before').find(
      (r) => r.style.getPropertyValue('position') === 'absolute'
    )!;
    expect(before.style.cssText).toContain(
      'var(--icon-button-hit-neighbour-start, 44px)'
    );
    // The row tells its own buttons (not the row, so nested rows don't
    // inherit it) the gap it lays out with.
    const row = screen.getByTestId('row');
    const gapRules = varRules(row, '--icon-button-hit-gap');
    expect(gapRules).toHaveLength(1);
    expect(gapRules[0].selectorText).toMatch(/>\s*:is\(button/);
  });

  it('reaches only half the declared gap toward a control after it (or after hidden ones)', () => {
    wrap(
      <IconButton aria-label="검색" size="sm">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '검색' });
    const ahead = varRules(button, '--icon-button-hit-neighbour-end');
    expect(ahead).toHaveLength(1);
    expect(ahead[0].selectorText).toMatch(/:has\(\+/);
    // the direct neighbour and up to two hidden elements in between
    expect(ahead[0].selectorText.match(/\+/g)?.length).toBe(6);
    // half the declared gap plus the border; no gap declared = 0 + border
    expect(
      ahead[0].style.getPropertyValue('--icon-button-hit-neighbour-end').trim()
    ).toBe('calc(var(--icon-button-hit-gap, 0px) / 2 + 1px)');
  });

  it('keeps the ink size the call site chose', () => {
    wrap(
      <IconButton aria-label="삭제" size="sm">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '삭제' });
    // The coarse-pointer rules on the button itself set only custom
    // properties and the anchoring `translate: 0 0`: no size, padding or
    // margin.
    const own = rulesFor(button, '').filter(
      (r) => !r.selectorText.includes('::before') && inCoarseMedia(r)
    );
    for (const rule of own) {
      for (const prop of Array.from(rule.style)) {
        expect(prop).toMatch(/^(--|(-[a-z]+-)?translate$)/);
      }
    }
  });

  it("a disabled button's extra area takes no taps", () => {
    wrap(
      <IconButton aria-label="이전" size="sm" disabled>
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '이전' });
    const off = rulesFor(button, '::before').filter(
      (r) => r.style.getPropertyValue('pointer-events') === 'none'
    );
    expect(off).toHaveLength(1);
    expect(off[0].selectorText).toMatch(/disabled/);
  });

  const areaRules = (button: HTMLElement) =>
    rulesFor(button, '::before').filter(
      (r) =>
        inCoarseMedia(r) && r.style.getPropertyValue('position') === 'absolute'
    );

  it.each([
    ['position="static"', { position: 'static' }],
    ['position="static" scale="none"', { position: 'static', scale: 'none' }],
    ['css', { css: { position: 'static', scale: 'none' } }],
    ['responsive', { scale: { base: '1', md: 'none' } }],
  ])('keeps the area anchored to the button (%s)', (_name, props) => {
    // The insets are percentages of the containing block. `translate: 0 0`
    // in the touch rule makes the button one whatever its `position` or
    // `scale` — including Drawer.CloseTrigger's class-merged `asChild`
    // `position="static"`, which never reaches IconButton as a prop.
    wrap(
      <IconButton aria-label="닫기" {...(props as object)}>
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '닫기' });
    expect(areaRules(button)).toHaveLength(1);
    const anchor = rulesFor(button, '').filter(
      (r) =>
        inCoarseMedia(r) &&
        r.selectorText.includes(':where(') &&
        r.style.getPropertyValue('translate') !== ''
    );
    expect(anchor.map((r) => r.style.getPropertyValue('translate'))).toEqual([
      '0 0',
    ]);
  });

  it("a caller's translate wins over the anchor (zero specificity)", () => {
    wrap(
      <IconButton aria-label="닫기" translate="0 -50%">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '닫기' });
    const anchor = rulesFor(button, '').find(
      (r) => inCoarseMedia(r) && r.style.getPropertyValue('translate') === '0 0'
    );
    expect(anchor?.selectorText).toMatch(/^\*?:where\(\./);
    expect(areaRules(button)).toHaveLength(1);
  });

  it.each([
    ['translate="none"', { translate: 'none' }],
    ['css', { css: { translate: 'none' } }],
    ['responsive', { translate: { base: 'none', md: '0 0' } }],
  ])(
    'a call site that clears the translate anchor (%s) gets no area',
    (_name, props) => {
      wrap(
        <IconButton aria-label="닫기" {...(props as object)}>
          <TrashIcon />
        </IconButton>
      );
      expect(
        areaRules(screen.getByRole('button', { name: '닫기' }))
      ).toHaveLength(0);
    }
  );

  it('position="relative" (or absolute) keeps the area', () => {
    wrap(
      <IconButton aria-label="닫기" position="absolute">
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '닫기' });
    const area = rulesFor(button, '::before').filter(
      (r) =>
        inCoarseMedia(r) && r.style.getPropertyValue('position') === 'absolute'
    );
    expect(area).toHaveLength(1);
  });

  it('a call site that styles _before keeps it and gets no area', () => {
    wrap(
      <IconButton
        aria-label="알림"
        _before={{
          content: '""',
          position: 'absolute',
          top: '-1',
          right: '-1',
          boxSize: '2',
        }}
      >
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '알림' });
    const area = rulesFor(button, '::before').filter(inCoarseMedia);
    expect(area).toHaveLength(0);
  });

  it('a compound selector on its own ::before still opts out', () => {
    wrap(
      <IconButton
        aria-label="고정"
        css={{
          '&:is([aria-pressed="true"], [aria-expanded="true"])::before': {
            content: '""',
          },
        }}
      >
        <TrashIcon />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '고정' });
    const area = rulesFor(button, '::before').filter(
      (r) =>
        inCoarseMedia(r) && r.style.getPropertyValue('position') === 'absolute'
    );
    expect(area).toHaveLength(0);
  });

  it("styling a child's ::before keeps the area", () => {
    wrap(
      <IconButton
        aria-label="알림"
        css={{ '& > span::before': { content: '"•"' } }}
      >
        <span />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: '알림' });
    const area = rulesFor(button, '::before').filter(
      (r) =>
        inCoarseMedia(r) && r.style.getPropertyValue('position') === 'absolute'
    );
    expect(area).toHaveLength(1);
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

describe('iconButtonRow', () => {
  it('sets the flex gap and the gap the hit areas read, to the same value', () => {
    expect(iconButtonRow('4px')).toEqual({
      gap: '4px',
      css: {
        '& > :is(button, a, [role="button"])': {
          '--icon-button-hit-gap': '4px',
        },
      },
    });
  });
});

describe('iconButtonHitLimit', () => {
  it('FileItem merges its cap and a caller css array into one object, caller last', () => {
    expect(
      withRowHitCap([{ color: 'red' }, iconButtonHitLimit({ block: '0px' })])
    ).toEqual({
      '--icon-button-hit-block': '0px',
      '--icon-button-hit-gap': 'var(--chakra-spacing-2)',
      color: 'red',
    });
    expect(withRowHitCap([])).toEqual({
      '--icon-button-hit-block': '0.5em',
      '--icon-button-hit-gap': 'var(--chakra-spacing-2)',
    });
    wrap(
      <>
        <FileItem
          data-testid="arr-empty"
          fileName="a.pdf"
          onFileDelete={() => {}}
          css={[]}
        />
        <FileItem
          data-testid="arr-tight"
          fileName="b.pdf"
          onFileDelete={() => {}}
          css={[{ color: 'red' }, iconButtonHitLimit({ block: '0px' })]}
        />
      </>
    );
    const cap = (id: string) =>
      varRules(screen.getByTestId(id), '--icon-button-hit-block').map((r) =>
        r.style.getPropertyValue('--icon-button-hit-block').trim()
      );
    expect(cap('arr-empty')).toEqual(['0.5em']);
    expect(cap('arr-tight')).toEqual(['0px']);
    expect(getComputedStyle(screen.getByTestId('arr-tight')).color).toBe(
      'rgb(255, 0, 0)'
    );
  });

  it('sets only the sides it is given', () => {
    expect(iconButtonHitLimit({ block: '0px' })).toEqual({
      '--icon-button-hit-block': '0px',
    });
    expect(
      iconButtonHitLimit({ inlineStart: '0px', inlineEnd: '4px' })
    ).toEqual({
      '--icon-button-hit-inline-start': '0px',
      '--icon-button-hit-inline-end': '4px',
    });
  });

  it('reaches IconButtons through a wrapper', () => {
    wrap(
      <Flex data-testid="row" css={iconButtonHitLimit({ block: '0px' })}>
        <span>
          <IconButton aria-label="삭제" size="sm">
            <TrashIcon />
          </IconButton>
        </span>
      </Flex>
    );
    const row = screen.getByTestId('row');
    expect(varRules(row, '--icon-button-hit-block')).toHaveLength(1);
  });

  it('FileItem caps its buttons at the row padding; a caller css cap wins', () => {
    wrap(
      <>
        <FileItem data-testid="file" fileName="a.pdf" onFileDelete={() => {}} />
        <FileItem
          data-testid="tight"
          fileName="b.pdf"
          py={0}
          onFileDelete={() => {}}
          css={{ color: 'red', ...iconButtonHitLimit({ block: '0px' }) }}
        />
      </>
    );
    const cap = (id: string) =>
      varRules(screen.getByTestId(id), '--icon-button-hit-block').map((r) =>
        r.style.getPropertyValue('--icon-button-hit-block').trim()
      );
    expect(cap('file')).toEqual(['0.5em']);
    expect(cap('tight')).toEqual(['0px']);
    expect(getComputedStyle(screen.getByTestId('tight')).color).toBe(
      'rgb(255, 0, 0)'
    );
  });

  it('NavList keeps a trailing action to its own height and the space after it', () => {
    wrap(
      <NavList aria-label="최근 대화">
        <NavList.Item
          href="#a"
          trailingAction={
            <IconButton aria-label="더 보기" size="xs">
              <TrashIcon />
            </IconButton>
          }
        >
          보고서
        </NavList.Item>
      </NavList>
    );
    const slot = document.querySelector<HTMLElement>(
      '[data-part="trailing-action"]'
    )!;
    expect(varRules(slot, '--icon-button-hit-block')).toHaveLength(1);
    expect(varRules(slot, '--icon-button-hit-inline-start')).toHaveLength(1);
    expect(varRules(slot, '--icon-button-hit-inline-end')).toHaveLength(1);
  });
});
