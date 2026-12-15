import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { ActivityBorder } from './ActivityBorder';

const rulesFor = (el: Element) => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((s) => s.textContent ?? '')
    .join('\n');
  return el.className
    .split(' ')
    .filter((c) => c.startsWith('css-'))
    .flatMap((c) => css.split('}').filter((r) => r.includes(`.${c}`)))
    .join('}\n');
};

describe('ActivityBorder', () => {
  it('turns a conic arc of role colours where @property is available', async () => {
    // Registration is module-level, so this runs on a fresh copy of the module
    // with the browser API present.
    vi.resetModules();
    const registerProperty = vi.fn();
    vi.stubGlobal('CSS', { registerProperty });
    const { ActivityBorder: Fresh } = await import('./ActivityBorder');

    render(
      <ChakraProvider value={system}>
        <Fresh active data-testid="running">
          x
        </Fresh>
      </ChakraProvider>
    );
    const rules = rulesFor(await screen.findByTestId('running'));

    expect(registerProperty).toHaveBeenCalledWith(
      expect.objectContaining({ name: '--activity-angle', syntax: '<angle>' })
    );
    expect(rules).toContain('activity-turn');
    expect(rules).toContain('conic-gradient(from var(--activity-angle)');
    // Token references resolved to variables, none left as `{colors…}`.
    expect(rules).toContain('var(--chakra-colors-secondary-fg)');
    expect(rules).not.toContain('{colors');
    vi.unstubAllGlobals();
  });

  it('draws a static border when inactive', () => {
    render(
      <ChakraProvider value={system}>
        <ActivityBorder active={false} data-testid="b">
          x
        </ActivityBorder>
      </ChakraProvider>
    );
    const rules = rulesFor(screen.getByTestId('b'));
    expect(rules).toContain('var(--chakra-colors-border-subtle)');
    expect(rules).not.toContain('activity-turn');
  });

  it('falls back to a static secondary ring without @property', () => {
    // jsdom has no `CSS.registerProperty`, which is the unsupported browser.
    render(
      <ChakraProvider value={system}>
        <ActivityBorder active data-testid="b">
          x
        </ActivityBorder>
      </ChakraProvider>
    );
    const rules = rulesFor(screen.getByTestId('b'));
    expect(rules).toContain('var(--chakra-colors-secondary-fg)');
    expect(rules).not.toContain('activity-turn');
  });
});
