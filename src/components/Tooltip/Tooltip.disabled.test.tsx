import { useState } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Popover } from '@/components/Popover';

import { system } from '../../theme';
import { Tooltip } from './Tooltip';
import { TooltipProps } from './Tooltip.types';

const ui = (props: Partial<TooltipProps>) => (
  <ChakraProvider value={system}>
    <Tooltip content="hint" openDelay={0} {...props}>
      <button type="button">trigger</button>
    </Tooltip>
  </ChakraProvider>
);

// Lets zag's timers and microtasks (a controlled `open`) run.
const settle = (fn: () => void) =>
  act(async () => {
    fn();
    await new Promise((r) => setTimeout(r, 20));
  });

const hover = (el: HTMLElement) => settle(() => fireEvent.pointerMove(el));

// zag opens on focus only when it is focus-visible, i.e. after a key press.
const keyboardFocus = (el: HTMLElement) =>
  settle(() => {
    fireEvent.keyDown(el, { key: 'Tab' });
    el.focus();
  });

/**
 * A popover trigger passes its own open state as `disabled`. If toggling it
 * swapped the tree, React would remount the trigger and its open fill would
 * restart from transparent — a visible flicker.
 */
describe('Tooltip disabled', () => {
  it('keeps the same trigger node when disabled toggles', () => {
    const { rerender } = render(ui({ disabled: false }));
    const before = screen.getByRole('button', { name: 'trigger' });
    rerender(ui({ disabled: true }));
    expect(screen.getByRole('button', { name: 'trigger' })).toBe(before);
    rerender(ui({ disabled: false }));
    expect(screen.getByRole('button', { name: 'trigger' })).toBe(before);
  });

  it.each([
    ['hover', hover],
    ['keyboard focus', keyboardFocus],
  ])('opens on %s when enabled', async (_, open) => {
    render(ui({}));
    await open(screen.getByRole('button', { name: 'trigger' }));
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  it('never shows while disabled: hover, focus or a controlled open', async () => {
    const { rerender } = render(ui({ disabled: true }));
    const trigger = screen.getByRole('button', { name: 'trigger' });
    await hover(trigger);
    await keyboardFocus(trigger);
    expect(screen.queryByRole('tooltip')).toBeNull();
    await settle(() => rerender(ui({ disabled: true, open: true })));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('closes a showing tooltip when it becomes disabled, for good', async () => {
    const { rerender } = render(ui({}));
    await hover(screen.getByRole('button', { name: 'trigger' }));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await settle(() => rerender(ui({ disabled: true })));
    expect(screen.queryByRole('tooltip')).toBeNull();
    // Re-enabled, it stays shut until the next hover: the machine closed,
    // not just the content.
    await settle(() => rerender(ui({ disabled: false })));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('wrapping a popover trigger, hands the trigger back to the popover while open', async () => {
    const WithPopover = () => {
      const [open, setOpen] = useState(false);
      return (
        <Popover open={open} onOpenChange={(d) => setOpen(d.open)}>
          <Tooltip content="hint" disabled={open}>
            <Popover.Trigger asChild>
              <button type="button">trigger</button>
            </Popover.Trigger>
          </Tooltip>
          <Popover.Content>panel</Popover.Content>
        </Popover>
      );
    };
    render(
      <ChakraProvider value={system}>
        <WithPopover />
      </ChakraProvider>
    );
    const before = screen.getByRole('button', { name: 'trigger' });
    await settle(() => fireEvent.click(before));
    const trigger = screen.getByRole('button', { name: 'trigger' });
    expect(trigger).toBe(before);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // The tooltip's own trigger props would outrank these.
    expect(trigger.dataset.scope).toBe('popover');
    expect(trigger.dataset.state).toBe('open');
    expect(trigger.id).toMatch(/^popover:/);
  });

  it('opens on the first hover after re-enabling, even if hovered while disabled', async () => {
    const { rerender } = render(ui({}));
    const trigger = screen.getByRole('button', { name: 'trigger' });
    await hover(trigger);
    await settle(() => rerender(ui({ disabled: true })));
    await settle(() => fireEvent.pointerLeave(trigger));
    await settle(() => rerender(ui({ disabled: false })));
    await hover(trigger);
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  // An open zag tooltip stops Escape on the document before the app sees it.
  it.each([{ open: true }, { defaultOpen: true }])(
    'leaves Escape to the app while disabled, with %o',
    async (props) => {
      const onKeyDown = vi.fn();
      render(
        <div onKeyDown={onKeyDown}>{ui({ disabled: true, ...props })}</div>
      );
      await settle(() => {});
      fireEvent.keyDown(screen.getByRole('button', { name: 'trigger' }), {
        key: 'Escape',
      });
      expect(onKeyDown).toHaveBeenCalled();
    }
  );

  it('renders non-element children while disabled', () => {
    render(
      <ChakraProvider value={system}>
        <Tooltip content="hint" disabled>
          plain label
        </Tooltip>
      </ChakraProvider>
    );
    expect(screen.getByText('plain label')).toBeTruthy();
  });
});

describe('Tooltip trigger (enabled)', () => {
  it('passes triggerProps through: native disabled, the slot class', () => {
    render(ui({ triggerProps: { disabled: true } }));
    const trigger = screen.getByRole('button', { name: 'trigger' });
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    expect(trigger.classList.contains('chakra-tooltip__trigger')).toBe(true);
  });

  it("runs the caller's handler first, so preventDefault keeps it shut", async () => {
    render(ui({ triggerProps: { onPointerMove: (e) => e.preventDefault() } }));
    await hover(screen.getByRole('button', { name: 'trigger' }));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
