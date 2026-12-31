import { ChakraProvider } from '@chakra-ui/react';
import { render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { Masonry } from './Masonry';
import { packByRatio } from './packByRatio';

const wrap = (ui: React.ReactNode) => (
  <ChakraProvider value={system}>{ui}</ChakraProvider>
);

afterEach(() => vi.restoreAllMocks());

describe('packByRatio', () => {
  it('puts each item under the shortest column, at its own proportions', () => {
    // Two columns of 200: heights 400, 100, 200.
    expect(packByRatio([0.5, 2, 1], 416, 2, 16)).toEqual({
      columnWidth: 200,
      items: [
        { left: 0, top: 0, height: 400 },
        { left: 216, top: 0, height: 100 },
        { left: 216, top: 116, height: 200 },
      ],
      height: 400,
    });
  });

  it('does not move placed items when more are appended', () => {
    const ratios = [0.67, 1.78, 0.56, 1, 1.5, 0.67, 1];
    const before = packByRatio(ratios.slice(0, 4), 976, 4, 16).items;
    expect(packByRatio(ratios, 976, 4, 16).items.slice(0, 4)).toEqual(before);
  });

  it('stays finite with no items, no width or an invalid ratio', () => {
    expect(packByRatio([], 976, 4, 16).height).toBe(0);
    expect(packByRatio([1], 0, 4, 16).columnWidth).toBe(0);
    const heights = packByRatio([NaN, 0, -1, Infinity], 400, 4, 0).items.map(
      ({ height }) => height
    );
    expect(heights).toEqual([100, 100, 100, 100]);
  });
});

describe('Masonry with itemRatios', () => {
  const names = ['a', 'b', 'c', 'd'];
  const itemsIn = (masonry: HTMLElement) =>
    [...masonry.firstElementChild!.children] as HTMLElement[];
  const gallery = (
    shown: string[],
    numCols: number | ((w: number) => number)
  ) =>
    wrap(
      <Masonry
        data-testid="masonry"
        numCols={numCols}
        gap="16px"
        itemRatios={shown.map((name) => (name === 'a' ? 0.5 : 1))}
      >
        {shown.map((name) => (
          <button key={name}>{name}</button>
        ))}
      </Masonry>
    );

  it('keeps the DOM in the order of the children and never reads their height', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(416);
    const offsetHeight = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get');
    const { getByTestId } = render(gallery(names, 2));
    const items = itemsIn(getByTestId('masonry'));
    expect(items.map((item) => item.textContent)).toEqual(names);
    expect(items.every((item) => item.style.width !== '0px')).toBe(true);
    expect(offsetHeight).not.toHaveBeenCalled();
  });

  it('passes its own width to numCols', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    const numCols = vi.fn((width: number) => Math.floor(width / 200) || 1);
    const { getByTestId } = render(gallery(names, numCols));
    expect(numCols).toHaveBeenLastCalledWith(600);
    const items = itemsIn(getByTestId('masonry'));
    expect(items.filter((item) => item.style.top === '0px')).toHaveLength(3);
    // The fourth goes under the second: visual columns are [a] [b, d] [c].
    expect(items[3].style.insetInlineStart).toBe(
      items[1].style.insetInlineStart
    );
    expect(items.map((item) => item.textContent)).toEqual(names);
  });

  it('keeps the mounted items when the list is filtered', () => {
    const { getByText, rerender } = render(gallery(names, 2));
    const kept = getByText('c');
    rerender(gallery(['c', 'd'], 2));
    expect(getByText('c')).toBe(kept);
  });
});

describe('Masonry without itemRatios', () => {
  it('still measures the items and fills column by column', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.textContent === 'a' ? 300 : 50;
      }
    );
    const { getByTestId } = render(
      wrap(
        <Masonry data-testid="masonry" numCols={2} gap={2}>
          {['a', 'b', 'c', 'd'].map((name) => (
            <div key={name}>{name}</div>
          ))}
        </Masonry>
      )
    );
    await waitFor(() =>
      expect(
        [...getByTestId('masonry').children].map((column) =>
          [...column.children].map((item) => item.textContent)
        )
      ).toEqual([['a'], ['b', 'c', 'd']])
    );
  });
});
