import { ChakraProvider } from '@chakra-ui/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { Code } from '../Code';
import { CopyButton } from '../CodeTabs/CopyButton';
import { PasswordInput } from '../PasswordInput';

vi.mock('shiki', () => ({
  createHighlighter: vi.fn().mockResolvedValue({
    codeToHtml: (code: string) => `<pre><code>${code}</code></pre>`,
    dispose: vi.fn(),
  }),
}));

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

/** Whether each of the two stacked glyphs is the hidden one: [from, to]. */
const hiddenGlyphs = (button: HTMLElement) => {
  const cell = button.querySelector('span[aria-hidden]') as HTMLElement;
  return Array.from(cell.children).map((g) => g.hasAttribute('data-hidden'));
};

describe('components that swap their icon through IconSwap', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });
  afterEach(() => vi.useRealTimers());

  const copyButtons: [string, React.ReactNode][] = [
    ['CodeTabs', <CopyButton key="tabs" code="x" onCopy={() => {}} />],
    [
      'Code (floating)',
      <Code key="code" hideHeader language="bash" onCopy={() => {}}>
        x
      </Code>,
    ],
  ];

  it.each(copyButtons)(
    '%s: copy crosses to a check, renames the button, then reverts',
    async (_name, ui) => {
      wrap(ui);
      const button = screen.getByRole('button', { name: '복사' });
      expect(hiddenGlyphs(button)).toEqual([false, true]);

      await act(async () => {
        fireEvent.click(button);
      });
      expect(button).toHaveAccessibleName('복사 완료');
      expect(hiddenGlyphs(button)).toEqual([true, false]);

      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(button).toHaveAccessibleName('복사');
      expect(hiddenGlyphs(button)).toEqual([false, true]);
    }
  );

  it('Code header: copy crosses to a check', async () => {
    wrap(
      <Code language="bash" onCopy={() => {}}>
        x
      </Code>
    );
    const button = screen.getByRole('button', { name: 'Copy code' });
    expect(hiddenGlyphs(button)).toEqual([false, true]);
    await act(async () => {
      fireEvent.click(button);
    });
    expect(hiddenGlyphs(button)).toEqual([true, false]);
  });

  it('PasswordInput: the eye follows visibility', () => {
    wrap(<PasswordInput aria-label="비밀번호" />);
    const button = screen.getByRole('button');
    expect(hiddenGlyphs(button)).toEqual([false, true]);
    // jsdom's PointerEvent drops `button`; the handler acts on the primary one.
    fireEvent(
      button,
      new MouseEvent('pointerdown', { bubbles: true, button: 0 })
    );
    expect(hiddenGlyphs(button)).toEqual([true, false]);
    expect(screen.getByLabelText('비밀번호')).toHaveAttribute('type', 'text');
  });
});
