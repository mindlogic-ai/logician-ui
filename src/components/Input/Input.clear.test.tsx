import { useState } from 'react';
import { ChakraProvider, Field } from '@chakra-ui/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { MOTION_DURATION_MS } from '../../theme/motion';
import { Input } from './Input';

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

const Harness = ({ onClear }: { onClear?: () => void }) => {
  const [value, setValue] = useState('3분기 매출');
  return (
    <Input
      aria-label="검색"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onClear={() => {
        setValue('');
        onClear?.();
      }}
    />
  );
};

describe('Input onClear', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders no clear button without onClear — today’s input', () => {
    wrap(<Input aria-label="검색" value="x" onChange={() => {}} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a labelled × while the field has a value', () => {
    wrap(<Harness />);
    expect(screen.getByRole('button', { name: '지우기' })).toBeInTheDocument();
  });

  it('dissolves first, then calls onClear and keeps focus in the field', () => {
    const onClear = vi.fn();
    wrap(<Harness onClear={onClear} />);
    const input = screen.getByRole('textbox', { name: '검색' });

    fireEvent.click(screen.getByRole('button', { name: '지우기' }));

    // The text is still there while it dissolves, and the input is marked.
    expect(input).toHaveAttribute('data-clearing');
    expect(onClear).not.toHaveBeenCalled();
    expect(input).toHaveFocus();

    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.fast);
    });

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
    expect(input).not.toHaveAttribute('data-clearing');
    expect(input).toHaveFocus();
  });

  it('takes the × out of sight and out of the tab order once empty', () => {
    wrap(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: '지우기' }));
    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.fast);
    });

    // Still in the layout (so the text does not reflow), but hidden.
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
    const hidden = screen.getByRole('button', { hidden: true });
    expect(hidden).toHaveAttribute('tabindex', '-1');
    expect(hidden).toHaveAttribute('aria-hidden', 'true');
  });

  it('offers no × on a read-only field', () => {
    wrap(<Input aria-label="검색" value="x" readOnly onClear={() => {}} />);
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });

  it('lets typing during the dissolve land in an empty field', () => {
    const onClear = vi.fn();
    wrap(<Harness onClear={onClear} />);
    const input = screen.getByRole('textbox', { name: '검색' });

    fireEvent.click(screen.getByRole('button', { name: '지우기' }));
    // A key mid-dissolve finishes the clear at once...
    fireEvent.keyDown(input, { key: 'a' });
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
    fireEvent.change(input, { target: { value: 'a' } });

    // ...and the pending timer no longer wipes what was typed.
    act(() => {
      vi.advanceTimersByTime(MOTION_DURATION_MS.fast);
    });
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('a');
  });

  it('offers no × when a surrounding field is disabled or read-only', () => {
    wrap(
      <>
        <Field.Root disabled>
          <Input
            aria-label="a"
            value="x"
            onChange={() => {}}
            onClear={vi.fn()}
          />
        </Field.Root>
        <Field.Root readOnly>
          <Input
            aria-label="b"
            value="x"
            onChange={() => {}}
            onClear={vi.fn()}
          />
        </Field.Root>
      </>
    );
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });

  it('shows the × for an uncontrolled default value', () => {
    wrap(<Input aria-label="검색" defaultValue="draft" onClear={() => {}} />);
    expect(screen.getByRole('button', { name: '지우기' })).toBeInTheDocument();
  });
});
