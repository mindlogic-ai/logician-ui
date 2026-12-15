import { useLayoutEffect } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { MOTION_DURATION_MS } from '../../theme/motion';
import { SuccessMark } from './SuccessMark';

const ui = (show: boolean, onHide?: () => void) => (
  <ChakraProvider value={system}>
    <SuccessMark show={show} label="저장됨" onHide={onHide} />
  </ChakraProvider>
);

/** What a screen reader gets from the region: its text minus `aria-hidden`. */
const spoken = (el: Element) => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden]').forEach((n) => n.remove());
  return copy.textContent ?? '';
};

describe('SuccessMark', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps an empty polite live region in the DOM while idle', () => {
    // The region has to exist before it is filled, or the announcement is
    // missed — a live region that mounts with its text is not announced.
    render(ui(false));
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('');
  });

  it('fills the region with the label when shown, then clears itself', () => {
    const onHide = vi.fn();
    const { rerender } = render(ui(false, onHide));
    rerender(ui(true, onHide));
    expect(screen.getByRole('status')).toHaveTextContent('저장됨');

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    // Leaving: still there while it fades.
    expect(screen.getByRole('status')).toHaveTextContent('저장됨');
    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.fast);
    });
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(onHide).toHaveBeenCalledTimes(1);
  });

  it('mounted already shown, fills the region only after it is in the DOM', () => {
    // A region inserted with its text is not announced; it has to change.
    const seen: string[] = [];
    const Probe = () => {
      useLayoutEffect(() => {
        seen.push(spoken(screen.getByRole('status')));
      }, []);
      return null;
    };
    render(
      <ChakraProvider value={system}>
        <SuccessMark show label="저장됨" />
        <Probe />
      </ChakraProvider>
    );
    expect(seen).toEqual(['']);
    expect(spoken(screen.getByRole('status'))).toBe('저장됨');
  });

  it('keeps the visible mark out of the accessibility tree', () => {
    render(ui(true));
    // Exactly one copy of the label is exposed: the live region's.
    expect(screen.getAllByText('저장됨')).toHaveLength(2);
    expect(
      screen.getAllByText('저장됨').filter((el) => !el.closest('[aria-hidden]'))
    ).toHaveLength(1);
  });
});
