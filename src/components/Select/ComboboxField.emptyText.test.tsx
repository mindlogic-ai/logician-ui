import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { ComboboxField } from './ComboboxField';

// Opening a combobox by typing needs layout jsdom does not have, so the root
// is rendered open; with no options the list is empty and `Combobox.Empty`
// shows the message.
vi.mock('./Combobox', async (importOriginal) => {
  const mod = await importOriginal<typeof import('./Combobox')>();
  const Root = (props: Record<string, unknown>) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <mod.Combobox.Root {...(props as any)} open />
  );
  return { ...mod, Combobox: Object.assign({}, mod.Combobox, { Root }) };
});

describe('ComboboxField emptyText', () => {
  // Following LogicianProvider's language is useTranslate's job, covered in
  // useTranslate.test.tsx.
  it('defaults to the built-in string, Korean outside a provider', async () => {
    render(
      <ChakraProvider value={system}>
        <ComboboxField options={[]} ariaLabel="과일" />
      </ChakraProvider>
    );
    expect(await screen.findByText('검색 결과가 없습니다')).toBeTruthy();
    expect(screen.queryByText('No results found')).toBeNull();
  });

  it('keeps an emptyText the caller passes', async () => {
    render(
      <ChakraProvider value={system}>
        <ComboboxField
          options={[]}
          ariaLabel="과일"
          emptyText="일치하는 과일이 없습니다"
        />
      </ChakraProvider>
    );
    expect(await screen.findByText('일치하는 과일이 없습니다')).toBeTruthy();
  });
});
