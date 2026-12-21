import { ChakraProvider, type InputGroupProps } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { SearchIcon } from '../Icon';
import { Input } from './Input';

/**
 * Chakra's InputElement defaults to `fg.muted`, which is darker than the
 * `border.control` outline. Input sets `fg.icon` on both icon slots so an icon
 * without its own colour matches the DS icon token, and an icon that passes
 * its own colour keeps it.
 */
const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

describe('Input icon colour', () => {
  it('gives leftIcon and rightIcon fg.icon when the icon has no colour', () => {
    wrap(
      <Input
        aria-label="search"
        leftIcon={<SearchIcon data-testid="left" />}
        rightIcon={<SearchIcon data-testid="right" />}
      />
    );
    // The slot (InputElement) carries the colour and the icon inherits it.
    // leftIcon sits directly in its slot; rightIcon is wrapped in a measuring div.
    const leftSlot = screen.getByTestId('left').parentElement!;
    const rightSlot = screen.getByTestId('right').parentElement!.parentElement!;
    expect(getComputedStyle(leftSlot).color).toContain('fg-icon');
    expect(getComputedStyle(rightSlot).color).toContain('fg-icon');
  });

  it('keeps fg.icon when wrapperProps passes other slot props', () => {
    wrap(
      <Input
        aria-label="search"
        leftIcon={<SearchIcon data-testid="left" />}
        rightIcon={<SearchIcon data-testid="right" />}
        wrapperProps={
          {
            startElementProps: { textStyle: 'sm' },
            endElementProps: { textStyle: 'sm' },
          } as InputGroupProps
        }
      />
    );
    const leftSlot = screen.getByTestId('left').parentElement!;
    const rightSlot = screen.getByTestId('right').parentElement!.parentElement!;
    expect(getComputedStyle(leftSlot).color).toContain('fg-icon');
    expect(getComputedStyle(rightSlot).color).toContain('fg-icon');
  });

  it('keeps a colour the icon passes itself', () => {
    wrap(
      <Input
        aria-label="search"
        leftIcon={<SearchIcon data-testid="left" color="danger.fg" />}
      />
    );
    expect(getComputedStyle(screen.getByTestId('left')).color).toContain(
      'danger-fg'
    );
  });
});
