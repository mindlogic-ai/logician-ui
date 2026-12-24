import { useState } from 'react';
import { ChakraProvider, Field } from '@chakra-ui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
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
  it('renders no clear button without onClear — today’s input', () => {
    wrap(<Input aria-label="검색" value="x" onChange={() => {}} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a labelled × while the field has a value', () => {
    wrap(<Harness />);
    expect(screen.getByRole('button', { name: '지우기' })).toBeInTheDocument();
  });

  it('empties at once, calls onClear and keeps focus in the field', () => {
    const onClear = vi.fn();
    wrap(<Harness onClear={onClear} />);
    const input = screen.getByRole('textbox', { name: '검색' });

    fireEvent.click(screen.getByRole('button', { name: '지우기' }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('takes the × out of sight and out of the tab order once empty', () => {
    wrap(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: '지우기' }));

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

  it('shows the × for an uncontrolled default value and empties it', () => {
    wrap(<Input aria-label="검색" defaultValue="draft" onClear={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: '지우기' }));
    expect(screen.getByRole('textbox', { name: '검색' })).toHaveValue('');
  });
});
