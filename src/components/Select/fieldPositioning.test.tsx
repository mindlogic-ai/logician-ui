import { ChakraProvider } from '@chakra-ui/react';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { ComboboxField } from './ComboboxField';
import { SelectField } from './SelectField';

// The hide-on-detach behaviour (and SelectField closing on it) needs real
// layout — jsdom reports every rect as 0×0, which floating-ui reads as
// detached — so it is covered by a browser check in the PR, not here;
// what this file guards is that both field wrappers hand it to their root, and
// that a caller can still override or opt out.
const rootProps = vi.hoisted(() => [] as Record<string, unknown>[]);

vi.mock('./Select', async (importOriginal) => {
  const mod = await importOriginal<typeof import('./Select')>();
  const Root = (props: Record<string, unknown>) => {
    rootProps.push(props);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return <mod.Select.Root {...(props as any)} />;
  };
  return { ...mod, Select: Object.assign({}, mod.Select, { Root }) };
});

vi.mock('./Combobox', async (importOriginal) => {
  const mod = await importOriginal<typeof import('./Combobox')>();
  const Root = (props: Record<string, unknown>) => {
    rootProps.push(props);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return <mod.Combobox.Root {...(props as any)} />;
  };
  return { ...mod, Combobox: Object.assign({}, mod.Combobox, { Root }) };
});

const options = [
  { label: '전체 카테고리', value: 'all' },
  { label: '크레딧 및 결제', value: 'credit' },
];

const lastPositioning = () => rootProps.at(-1)?.positioning;

describe.each([
  ['SelectField', SelectField, { sameWidth: true }],
  ['ComboboxField', ComboboxField, {}],
] as const)('%s positioning', (_name, Field, rootDefaults) => {
  beforeEach(() => {
    rootProps.length = 0;
  });

  const renderField = (positioning?: Record<string, unknown>) =>
    render(
      <ChakraProvider value={system}>
        <Field
          ariaLabel="카테고리"
          options={options}
          positioning={positioning}
        />
      </ChakraProvider>
    );

  it('hides the menu when its trigger scrolls out of view by default', () => {
    renderField();
    expect(lastPositioning()).toEqual({
      ...rootDefaults,
      hideWhenDetached: true,
    });
  });

  it('merges caller options over the default', () => {
    renderField({ placement: 'bottom-end' });
    expect(lastPositioning()).toEqual({
      ...rootDefaults,
      hideWhenDetached: true,
      placement: 'bottom-end',
    });
  });

  it('lets the caller opt out', () => {
    renderField({ hideWhenDetached: false });
    expect(lastPositioning()).toEqual({
      ...rootDefaults,
      hideWhenDetached: false,
    });
  });
});
