import { ChakraProvider } from '@chakra-ui/react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { MOTION_DURATION_MS } from '../../theme/motion';
import { ContentSwap } from './ContentSwap';

const ui = (loading: boolean) => (
  <ChakraProvider value={system}>
    <ContentSwap
      loading={loading}
      fallback={<div>skeleton</div>}
      data-testid="box"
    >
      <div>rows</div>
    </ContentSwap>
  </ChakraProvider>
);

const animationOf = (el: Element) => getComputedStyle(el).animationName;

describe('ContentSwap', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders content that is already there with no motion', () => {
    render(ui(false));
    expect(screen.getByText('rows')).toBeInTheDocument();
    expect(animationOf(screen.getByTestId('box'))).toBeFalsy();
  });

  it('marks the region busy while the fallback shows', () => {
    render(ui(true));
    expect(screen.getByText('skeleton')).toBeInTheDocument();
    expect(screen.getByTestId('box')).toHaveAttribute('aria-busy', 'true');
    expect(animationOf(screen.getByTestId('box'))).toBeFalsy();
  });

  it('fades the fallback out, then brings the content in', () => {
    const { rerender } = render(ui(true));
    rerender(ui(false));

    expect(screen.getByText('skeleton')).toBeInTheDocument();
    expect(animationOf(screen.getByTestId('box'))).toBe('fade-out');

    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.fast);
    });

    expect(screen.getByText('rows')).toBeInTheDocument();
    expect(animationOf(screen.getByTestId('box'))).toBe('appear-in-blur');
    expect(screen.getByTestId('box')).not.toHaveAttribute('aria-busy');

    // Once it has played, the wrapper is left with no animation (and so no
    // filled transform) — the same as content that never loaded.
    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.base);
    });
    expect(animationOf(screen.getByTestId('box'))).toBeFalsy();
    expect(screen.getByText('rows')).toBeInTheDocument();
  });

  it('under reduced motion, swaps straight to the content', () => {
    // jsdom has no matchMedia; stand one in that reports the OS setting.
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      const { rerender } = render(ui(true));
      rerender(ui(false));
      expect(screen.getByText('rows')).toBeInTheDocument();
      expect(screen.queryByText('skeleton')).toBeNull();
      expect(animationOf(screen.getByTestId('box'))).toBeFalsy();
    } finally {
      window.matchMedia = original;
    }
  });
});
