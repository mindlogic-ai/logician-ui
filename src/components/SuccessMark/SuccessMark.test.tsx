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

describe('SuccessMark', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps an empty polite live region in the DOM while idle', () => {
    // The region has to exist before it is filled, or the announcement is
    // missed — a live region that mounts with its text is not announced.
    render(ui(false));
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toBeEmptyDOMElement();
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
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(onHide).toHaveBeenCalledTimes(1);
  });
});
