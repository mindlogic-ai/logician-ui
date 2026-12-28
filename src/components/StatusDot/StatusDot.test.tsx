import { createRef } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { StatusDot } from './StatusDot';
import { statusDotToneColors } from './StatusDot.styles';
import type { StatusDotTone } from './StatusDot.types';

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

const getDot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-status-dot]')!;

/** The CSS Chakra emitted for the element's classes. */
const cssOf = (el: HTMLElement) => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  return Array.from(el.classList)
    .flatMap((cls) => css.match(new RegExp(`\\.${cls}\\{[^}]*\\}`, 'g')) ?? [])
    .join('\n');
};

describe('StatusDot', () => {
  it('shows the label next to a dot hidden from assistive tech', () => {
    const { container } = wrap(<StatusDot tone="success">게시 중</StatusDot>);
    expect(getDot(container).getAttribute('aria-hidden')).toBe('true');
    const label = screen.getByText('게시 중');
    expect(label.closest('[aria-hidden]')).toBeNull();
    expect(cssOf(label)).not.toMatch(/position:absolute/);
  });

  it('hideLabel keeps the label in the accessibility tree only', () => {
    wrap(
      <button type="button">
        게시
        <StatusDot tone="warning" hideLabel>
          변경 있음
        </StatusDot>
      </button>
    );
    expect(
      screen.getByRole('button', { name: /게시\s*변경 있음/ })
    ).toBeTruthy();
    const label = screen.getByText('변경 있음');
    expect(label.closest('[aria-hidden]')).toBeNull();
    expect(cssOf(label)).toMatch(/position:absolute/);
  });

  it.each([undefined, null, false, ''])(
    'renders only a hidden dot for the label %j',
    (label) => {
      wrap(
        <StatusDot tone="danger" data-testid="d">
          {label}
        </StatusDot>
      );
      const dot = screen.getByTestId('d');
      expect(dot.dataset.statusDot).toBe('danger');
      expect(dot.getAttribute('aria-hidden')).toBe('true');
      expect(dot.childNodes).toHaveLength(0);
    }
  );

  it.each(Object.entries(statusDotToneColors) as [StatusDotTone, string][])(
    'tone %s fills with %s',
    (tone, token) => {
      const { container } = wrap(<StatusDot tone={tone} />);
      expect(cssOf(getDot(container))).toContain(
        `--chakra-colors-${token.replace('.', '-')}`
      );
    }
  );

  it('is 8px by default and 6px at sm', () => {
    const { container, rerender } = wrap(<StatusDot tone="info" />);
    expect(cssOf(getDot(container))).toMatch(/width:8px/);
    rerender(
      <ChakraProvider value={system}>
        <StatusDot tone="info" size="sm" />
      </ChakraProvider>
    );
    expect(cssOf(getDot(container))).toMatch(/width:6px/);
  });

  it('animates only with pulse', () => {
    const { container, rerender } = wrap(<StatusDot tone="danger" />);
    expect(cssOf(getDot(container))).not.toMatch(/animation-name/);
    rerender(
      <ChakraProvider value={system}>
        <StatusDot tone="danger" pulse />
      </ChakraProvider>
    );
    expect(cssOf(getDot(container))).toMatch(/animation-name:pulse/);
  });

  it('passes ref and style props to the outermost element', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = wrap(
      <StatusDot tone="success" ref={ref} marginTop="7px">
        게시 중
      </StatusDot>
    );
    expect(ref.current).toBe(getDot(container).parentElement);
    expect(cssOf(ref.current!)).toMatch(/margin-top:7px/);
  });
});
