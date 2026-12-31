import { renderToString } from 'react-dom/server';
import { ChakraProvider } from '@chakra-ui/react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { Masonry } from './Masonry';
import { MasonryProps } from './Masonry.types';
import { packColumns } from './packColumns';

describe('packColumns', () => {
  it('puts each item under the shortest column', () => {
    expect(packColumns([400, 100, 200], 2, 16)).toEqual([
      { column: 0, top: 0 },
      { column: 1, top: 0 },
      { column: 1, top: 116 },
    ]);
  });

  it('takes the first of columns that differ by a fraction of a px', () => {
    const items = packColumns([106.53, 106.52, 106.5, 50], 3, 16);
    expect(items[3].column).toBe(0);
  });

  it('deals the items round-robin when inTurn', () => {
    const items = packColumns([400, 100, 200], 2, 16, true);
    expect(items.map(({ column }) => column)).toEqual([0, 1, 0]);
  });

  it('does not move placed items when more are appended', () => {
    const heights = [300, 120, 410, 200, 150, 90];
    const before = packColumns(heights.slice(0, 4), 3, 8);
    expect(packColumns(heights, 3, 8).slice(0, 4)).toEqual(before);
  });
});

describe('Masonry', () => {
  // jsdom has no layout: heights come from the text, and `width` 0 is what a
  // closed popover reads.
  let width = 0;
  let heights: Record<string, number> = {};
  let resize: () => void = () => {};

  beforeEach(() => {
    width = 400;
    heights = { a: 300, b: 50, c: 50, d: 50 };
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
      () => width
    );
    const computed = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      (element, pseudo) => {
        const height = width ? (heights[element.textContent ?? ''] ?? 0) : 0;
        return new Proxy(computed(element, pseudo), {
          get: (style, name) =>
            name === 'height'
              ? `${height}px`
              : name === 'rowGap'
                ? '0px'
                : Reflect.get(style, name),
        });
      }
    );
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const ui = (names: string[], props: Partial<MasonryProps> = {}) => (
    <ChakraProvider value={system}>
      <Masonry data-testid="masonry" numCols={2} gap="0px" {...props}>
        {names.map((name) => (
          <button key={name}>{name}</button>
        ))}
      </Masonry>
    </ChakraProvider>
  );
  const itemsIn = (masonry: HTMLElement) =>
    // The last child is the width probe.
    [...masonry.children].slice(0, -1) as HTMLElement[];
  const tops = (masonry: HTMLElement) =>
    itemsIn(masonry).map((item) => item.style.marginTop);
  const names = ['a', 'b', 'c', 'd'];

  it('is placed by height once rendered, in the order of the children', () => {
    const { getByTestId } = render(ui(names));
    const masonry = getByTestId('masonry');
    expect(itemsIn(masonry).map((item) => item.textContent)).toEqual(names);
    // a is tall, so b, c and d stack beside it.
    expect(tops(masonry)).toEqual(['0px', '0px', '50px', '100px']);
  });

  it('places nothing by the zeros of a hidden parent, and is final as soon as it shows', () => {
    width = 0;
    const { getByTestId } = render(ui(names));
    const masonry = getByTestId('masonry');
    expect(tops(masonry)).toEqual(['', '', '', '']);
    width = 400;
    act(() => resize());
    expect(tops(masonry)).toEqual(['0px', '0px', '50px', '100px']);
    // Closed again: the places stay for the next time it opens.
    width = 0;
    act(() => resize());
    expect(tops(masonry)).toEqual(['0px', '0px', '50px', '100px']);
  });

  it('moves the items when one changes height, without remounting them', () => {
    const { getByTestId, getByText } = render(ui(names));
    const c = getByText('c');
    heights = { a: 50, b: 300, c: 50, d: 50 };
    act(() => resize());
    expect(tops(getByTestId('masonry'))).toEqual([
      '0px',
      '0px',
      '50px',
      '100px',
    ]);
    expect(getByText('c')).toBe(c);
    expect(itemsIn(getByTestId('masonry'))[2].style.gridColumn).toBe('1');
  });

  it('places appended items in the same render', () => {
    const { getByTestId, rerender } = render(ui(names.slice(0, 2)));
    rerender(ui(names));
    expect(tops(getByTestId('masonry'))).toEqual([
      '0px',
      '0px',
      '50px',
      '100px',
    ]);
  });

  it('passes its own width to numCols', () => {
    const numCols = vi.fn((space: number) => (space > 300 ? 4 : 1));
    const { getByTestId } = render(ui(names, { numCols }));
    expect(numCols).toHaveBeenLastCalledWith(400);
    expect(tops(getByTestId('masonry'))).toEqual(['0px', '0px', '0px', '0px']);
  });

  it('renders a plain grid on the server', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = renderToString(ui(names));
    expect(html).not.toContain('margin-top');
  });
});
