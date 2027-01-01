import { ChakraProvider } from '@chakra-ui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { CornerBadge } from './CornerBadge';

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

/** The Float's top / end offsets, read from the rule Chakra emitted for it. */
const floatOffsets = (badge: HTMLElement) => {
  const cls = badge.parentElement?.className.split(' ').at(-1);
  const css = Array.from(document.querySelectorAll('style'))
    .map((s) => s.textContent)
    .join('\n');
  const rule = css.match(new RegExp(`\\.${cls}\\{([^}]*)\\}`))?.[1] ?? '';
  const read = (prop: string) =>
    rule.match(new RegExp(`(?:^|;)${prop}:([^;]*)`))?.[1];
  return { top: read('inset-block-start'), end: read('inset-inline-end') };
};

describe('CornerBadge', () => {
  it('renders the icon and floats the badge in the same span', () => {
    wrap(
      <CornerBadge count={3} data-testid="b">
        <svg data-testid="icon" />
      </CornerBadge>
    );
    const icon = screen.getByTestId('icon');
    const badge = screen.getByTestId('b');
    expect(badge.textContent).toBe('3');
    expect(icon.parentElement?.tagName).toBe('SPAN');
    expect(icon.parentElement?.contains(badge)).toBe(true);
    // badge → Float span → wrapper span
    expect(badge.parentElement?.tagName).toBe('SPAN');
    expect(badge.parentElement?.parentElement).toBe(icon.parentElement);
  });

  it('keeps the icon and drops the badge at count 0', () => {
    const { container } = wrap(
      <CornerBadge count={0}>
        <svg data-testid="icon" />
      </CornerBadge>
    );
    expect(screen.getByTestId('icon')).toBeTruthy();
    expect(container.querySelector('[data-count-badge]')).toBeNull();
    // The float left empty is hidden by its :empty rule
    const float = screen.getByTestId('icon').nextElementSibling;
    expect(float?.childElementCount).toBe(0);
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent)
      .join('\n');
    const emptyRule = new RegExp(
      `\\.${float?.className.split(' ').at(-1)}:is\\(:empty, \\[data-empty\\]\\)\\s*\\{[^}]*display:\\s*none`
    );
    expect(css).toMatch(emptyRule);
  });

  it('keeps the icon and drops the dot when invisible', () => {
    const { container } = wrap(
      <CornerBadge dot invisible>
        <svg data-testid="icon" />
      </CornerBadge>
    );
    expect(screen.getByTestId('icon')).toBeTruthy();
    expect(container.querySelector('[data-count-badge]')).toBeNull();
  });

  describe('overlap', () => {
    const DOT_INSIDE = 'var(--chakra-spacing-0\\.5)';

    it.each([
      ['dot, default', { dot: true }, DOT_INSIDE],
      ['count, default', { count: 3 }, '0'],
      ['dot, rectangular', { dot: true, overlap: 'rectangular' }, DOT_INSIDE],
      ['count, rectangular', { count: 3, overlap: 'rectangular' }, '0'],
      ['dot, circular', { dot: true, overlap: 'circular' }, '14%'],
      ['count, circular', { count: 3, overlap: 'circular' }, '14%'],
      ['count 120, circular', { count: 120, overlap: 'circular' }, '14%'],
    ] as const)('%s → offset %s', (_, props, offset) => {
      wrap(
        <CornerBadge {...props} data-testid="b">
          <svg />
        </CornerBadge>
      );
      expect(floatOffsets(screen.getByTestId('b'))).toEqual({
        top: offset,
        end: offset,
      });
    });

    it('still hides the badge at count 0 when circular', () => {
      const { container } = wrap(
        <CornerBadge count={0} overlap="circular">
          <svg data-testid="icon" />
        </CornerBadge>
      );
      expect(screen.getByTestId('icon')).toBeTruthy();
      expect(container.querySelector('[data-count-badge]')).toBeNull();
    });
  });

  it("passes the app's own outline through to the badge", () => {
    wrap(
      <CornerBadge count={3} outline="1px solid" data-testid="b">
        <svg />
      </CornerBadge>
    );
    const classes = screen.getByTestId('b').className.split(' ');
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent)
      .join('\n');
    const hasOutline = classes.some((cls) =>
      new RegExp(`\\.${cls}\\{[^}]*outline:1px solid`).test(css)
    );
    expect(hasOutline).toBe(true);
  });

  it('nests no div, so it is valid inside a button', () => {
    const { container } = wrap(
      <button type="button" aria-label="알림, 읽지 않음 3개">
        <CornerBadge count={3}>
          <svg />
        </CornerBadge>
      </button>
    );
    expect(container.querySelector('button div')).toBeNull();
  });

  describe('pop', () => {
    type Props = Omit<React.ComponentProps<typeof CornerBadge>, 'children'>;
    const ui = (props: Props) => (
      <ChakraProvider value={system}>
        <CornerBadge {...props} data-testid="b">
          <svg />
        </CornerBadge>
      </ChakraProvider>
    );
    const isPopping = () => {
      const css = Array.from(document.querySelectorAll('style'))
        .map((s) => s.textContent)
        .join('\n');
      return screen
        .getByTestId('b')
        .className.split(' ')
        .some((cls) =>
          new RegExp(`\\.${cls}\\{[^}]*animation-name:badge-pop`).test(css)
        );
    };

    it.each<[string, boolean, Props[]]>([
      ['0 → 1', true, [{ count: 0 }, { count: 1 }]],
      [
        'a dot turned on',
        true,
        [{ dot: true, invisible: true }, { dot: true }],
      ],
      [
        'a dot with a count',
        true,
        [
          { dot: true, count: 0 },
          { dot: true, count: 2 },
        ],
      ],
      [
        'read, then new again',
        true,
        [{ count: 2 }, { count: 0 }, { count: 1 }],
      ],
      [
        'loaded as 0, then 1',
        true,
        [{ isLoading: true }, { count: 0 }, { count: 1 }],
      ],
      ['there on mount', false, [{ count: 3 }]],
      ['loaded as 3', false, [{ count: 0, isLoading: true }, { count: 3 }]],
      [
        '3, loading, 3',
        false,
        [{ count: 3 }, { count: 3, isLoading: true }, { count: 3 }],
      ],
      ['1 → 2 after mount', false, [{ count: 1 }, { count: 2 }]],
      [
        'showZero, 0 → 1',
        false,
        [
          { count: 0, showZero: true },
          { count: 1, showZero: true },
        ],
      ],
    ])('%s: pops = %s', (_, expected, [first, ...rest]) => {
      const { rerender } = render(ui(first));
      rest.forEach((step) => rerender(ui(step)));
      expect(isPopping()).toBe(expected);
    });

    it('keeps the element when the count goes up, so the pop does not replay', () => {
      const { rerender } = render(ui({ count: 0 }));
      rerender(ui({ count: 1 }));
      const badge = screen.getByTestId('b');
      rerender(ui({ count: 2 }));
      expect(screen.getByTestId('b')).toBe(badge);
      expect(isPopping()).toBe(true);
    });

    it('drops the animation once it has played, so a later display change does not replay it', () => {
      const onAnimationEnd = vi.fn();
      const { rerender } = render(ui({ count: 0 }));
      rerender(ui({ count: 1, onAnimationEnd }));
      fireEvent.animationEnd(screen.getByTestId('b'));
      expect(isPopping()).toBe(false);
      expect(onAnimationEnd).toHaveBeenCalledOnce();
    });

    it('hides the badge while loading', () => {
      render(ui({ count: 3, isLoading: true }));
      expect(screen.queryByTestId('b')).toBeNull();
    });
  });
});
