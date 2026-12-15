import { ChakraProvider, createListCollection } from '@chakra-ui/react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { Combobox, Select } from '../Select';
import { Menu } from '.';

/**
 * Menu, Combobox and Select content grow out of their trigger: the recipe's slide and
 * fade, plus a scale. The recipe names its keyframes as a list, so the only way
 * to add a third is to restate the list — these pin that the restated list
 * keeps the recipe's two, and that reduced motion still wins over it.
 *
 * Asserting on the emitted rules rather than on computed style: jsdom matches
 * neither `[data-placement]` reliably nor the reduced-motion media query, and
 * the composition is what can rot.
 */
const unlayeredRulesFor = (el: Element) => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((s) => s.textContent ?? '')
    // Drop the recipe layer: these assertions are about our own styles.
    .map((text) => text.replace(/@layer recipes\{[\s\S]*?\}\}/g, ''))
    .join('\n');
  return el.className
    .split(' ')
    .filter((c) => c.startsWith('css-'))
    .flatMap((c) => css.split('}').filter((rule) => rule.includes(`.${c}`)))
    .join('}\n');
};

const contentOf = (ui: React.ReactNode) => {
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);
  return document.querySelector('[data-scope][data-part="content"]')!;
};

describe('anchored popups grow from their trigger', () => {
  it('Menu adds a scale to the recipe slide and fade, around the trigger', () => {
    const rules = unlayeredRulesFor(
      contentOf(
        <Menu defaultOpen>
          <Menu.Trigger>open</Menu.Trigger>
          <Menu.List portalled={false}>
            <Menu.Item value="a">A</Menu.Item>
          </Menu.List>
        </Menu>
      )
    );

    expect(rules).toContain('transform-origin:var(--transform-origin)');
    expect(rules).toContain('animation-name:slide-from-top,fade-in,scale-in');
    expect(rules).toContain(
      'animation-name:slide-to-bottom,fade-out,scale-out'
    );
    // Still on the anchored clock — the scale did not bring its own.
    expect(rules).toContain(
      'animation-duration:var(--chakra-durations-moderate)'
    );
    expect(rules).toContain(
      'animation-duration:var(--chakra-durations-faster)'
    );
  });

  it('keeps reduced motion a plain fade, at a specificity that beats the scale', () => {
    const rules = unlayeredRulesFor(
      contentOf(
        <Menu defaultOpen>
          <Menu.Trigger>open</Menu.Trigger>
          <Menu.List portalled={false}>
            <Menu.Item value="a">A</Menu.Item>
          </Menu.List>
        </Menu>
      )
    );
    const reduced = rules.slice(
      rules.indexOf('@media (prefers-reduced-motion: reduce)')
    );

    // `[data-placement]` is what lifts the fade to the same specificity as
    // the per-placement lists; without it they would win under reduce.
    expect(reduced).toMatch(
      /\[data-state=open\]\)\[data-placement\]\{[^}]*animation-name:fade-in/
    );
    expect(reduced).toMatch(
      /\[data-state=closed\]\)\[data-placement\]\{[^}]*animation-name:fade-out/
    );
    expect(reduced).not.toContain('scale-in');
  });

  it('Combobox content grows the same way', () => {
    const rules = unlayeredRulesFor(
      contentOf(
        <Combobox.Root
          collection={createListCollection({ items: ['a'] })}
          defaultOpen
        >
          <Combobox.Content>x</Combobox.Content>
        </Combobox.Root>
      )
    );

    expect(rules).toContain('animation-name:slide-from-top,fade-in,scale-in');
  });

  it('Select content grows the same way, and keeps the reduced-motion fade', () => {
    const rules = unlayeredRulesFor(
      contentOf(
        <Select.Root
          collection={createListCollection({ items: ['a'] })}
          defaultOpen
        >
          <Select.Content>x</Select.Content>
        </Select.Root>
      )
    );

    expect(rules).toContain('transform-origin:var(--transform-origin)');
    expect(rules).toContain('animation-name:slide-from-top,fade-in,scale-in');
    expect(rules).toContain(
      'animation-name:slide-to-bottom,fade-out,scale-out'
    );
    expect(rules).toContain(
      'animation-duration:var(--chakra-durations-moderate)'
    );
    const reduced = rules.slice(
      rules.indexOf('@media (prefers-reduced-motion: reduce)')
    );
    expect(reduced).toMatch(
      /\[data-state=open\]\)\[data-placement\]\{[^}]*animation-name:fade-in/
    );
    expect(reduced).not.toContain('scale-in');
  });
});
