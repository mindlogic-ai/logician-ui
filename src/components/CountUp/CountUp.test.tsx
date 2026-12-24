import { useState } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { CountUp } from './CountUp';

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

describe('CountUp mode="digits"', () => {
  const Harness = () => {
    const [value, setValue] = useState(12480);
    return (
      <>
        <button onClick={() => setValue(32480)}>top up</button>
        <CountUp to={value} mode="digits" data-testid="n" />
      </>
    );
  };

  /** The per-character spans, which carry the animation. */
  const glyphs = () =>
    Array.from(
      screen.getByTestId('n').querySelectorAll('[aria-hidden] > span')
    ) as HTMLElement[];

  it('says the whole number once, and hides the per-digit spans from assistive tech', () => {
    wrap(<Harness />);
    // The visually hidden copy is what a screen reader reads.
    expect(screen.getByText('12,480')).toBeInTheDocument();
    expect(
      glyphs()
        .map((g) => g.textContent)
        .join('')
    ).toBe('12,480');
    expect(glyphs()[0].parentElement).toHaveAttribute('aria-hidden');
  });

  it('does not animate on mount', () => {
    wrap(<Harness />);
    expect(
      glyphs().some((g) => g.style.getPropertyValue('--digit-index'))
    ).toBe(false);
  });

  it('replays only the digits that changed', () => {
    wrap(<Harness />);
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'top up' }));
    });

    const moving = glyphs().filter((g) =>
      g.style.getPropertyValue('--digit-index')
    );
    expect(moving.map((g) => g.textContent)).toEqual(['3']);
    // The first changed digit from the right is dealt first, with no wait.
    expect(moving[0].style.getPropertyValue('--digit-index')).toBe('0');
    expect(screen.getByText('32,480')).toBeInTheDocument();
  });

  it('keeps `format`', () => {
    wrap(
      <CountUp
        to={1250}
        mode="digits"
        format={(n) => `${n}원`}
        data-testid="n"
      />
    );
    expect(
      glyphs()
        .map((g) => g.textContent)
        .join('')
    ).toBe('1250원');
  });

  it('keeps a space from `format` visible inside its own box', () => {
    wrap(
      <CountUp
        to={1250}
        mode="digits"
        format={(n) => `${n} credits`}
        data-testid="n"
      />
    );
    const space = glyphs().find((g) => g.textContent === ' ')!;
    expect(getComputedStyle(space).whiteSpace).toBe('pre');
  });
});
