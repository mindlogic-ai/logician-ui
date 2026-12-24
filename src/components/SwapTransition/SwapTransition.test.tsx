import { useState } from 'react';
import { Box, ChakraProvider } from '@chakra-ui/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { system } from '../../theme';
import { SwapTransition } from './SwapTransition';

/**
 * Two regressions, both found only by looking at a real screen after this
 * shipped, and both invisible to a render-and-assert test that never re-renders
 * with new children.
 *
 * The component sits between a caller and its own subtree, which is a position
 * that has to be *transparent*: everything the caller passes has to reach the
 * element that moves, and every render that is not a swap has to reach the
 * screen. The first version was neither, so both are pinned here.
 */
const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

describe('SwapTransition', () => {
  it('renders children that change without a new transitionKey', () => {
    // The regression: the subtree was copied into state and refreshed from an
    // effect keyed on `transitionKey`, so a re-render carrying new children
    // under the SAME key never reached the screen. In the product this was a
    // radio that would not select — the state changed, the pixels did not.
    const Harness = () => {
      const [picked, setPicked] = useState<string | null>(null);
      return (
        <SwapTransition transitionKey="step-1">
          <div>
            <button onClick={() => setPicked('b')}>pick</button>
            <span>{picked ?? 'nothing'}</span>
          </div>
        </SwapTransition>
      );
    };

    wrap(<Harness />);
    expect(screen.getByText('nothing')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'pick' }));

    expect(screen.getByText('b')).toBeInTheDocument();
    expect(screen.queryByText('nothing')).not.toBeInTheDocument();
  });

  it('puts the caller layout props on the element that animates', () => {
    // The regression: the two states were stacked in a grid cell, which put the
    // children one element further in than the props. A caller filling a column
    // — `display="flex" flex={1} minH={0}`, what a full-height pane needs — had
    // its sizing land on an ancestor of the content, so the pane collapsed to
    // content height and the action bar below it rode up.
    //
    // Asserting on the child's PARENT rather than on a testid: the point is that
    // no unstyled element got between them.
    wrap(
      <SwapTransition
        transitionKey="a"
        display="flex"
        flexDirection="column"
        flex={1}
        minH={0}
      >
        <Box data-testid="pane">content</Box>
      </SwapTransition>
    );

    const wrapper = screen.getByTestId('pane').parentElement!;
    const style = getComputedStyle(wrapper);

    expect(style.display).toBe('flex');
    expect(style.flexDirection).toBe('column');
  });

  it('does not animate its first render unless asked', () => {
    const { container } = wrap(
      <SwapTransition transitionKey="a">
        <div>first</div>
      </SwapTransition>
    );

    // Falsy rather than `'none'`: jsdom reports an unset `animation-name` as
    // the empty string, and the assertion that matters is "no keyframe was
    // named", not which spelling of nothing came back.
    expect(
      getComputedStyle(container.firstElementChild!).animationName
    ).toBeFalsy();
  });

  it('animates the first render when animateInitial is set', () => {
    const { container } = wrap(
      <SwapTransition transitionKey="a" animateInitial>
        <div>first</div>
      </SwapTransition>
    );

    expect(getComputedStyle(container.firstElementChild!).animationName).toBe(
      'swap-in'
    );
  });

  it('plays the blurred pair only when blur is on', () => {
    const { container } = wrap(
      <SwapTransition transitionKey="a" animateInitial blur>
        <div>first</div>
      </SwapTransition>
    );

    expect(getComputedStyle(container.firstElementChild!).animationName).toBe(
      'swap-in-blur'
    );
  });

  it('holds the outgoing subtree on screen while it leaves', () => {
    const Harness = ({ step }: { step: string }) => (
      <SwapTransition transitionKey={step}>
        <div>{step}</div>
      </SwapTransition>
    );

    const { rerender } = wrap(<Harness step="one" />);
    expect(screen.getByText('one')).toBeInTheDocument();

    rerender(
      <ChakraProvider value={system}>
        <Harness step="two" />
      </ChakraProvider>
    );

    // Still the old content, and marked away from assistive tech while it goes.
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.queryByText('two')).not.toBeInTheDocument();
    expect(screen.getByText('one').parentElement).toHaveAttribute(
      'aria-hidden'
    );
  });
});

describe('SwapTransition axis and blur', () => {
  const vars = (el: Element) => {
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    return el.className
      .split(' ')
      .filter((c) => c.startsWith('css-'))
      .flatMap((c) => css.split('}').filter((r) => r.includes(`.${c}`)))
      .join('}');
  };

  it('travels horizontally with no blur by default — today’s swap', () => {
    const { container } = wrap(
      <SwapTransition transitionKey="a">
        <div>first</div>
      </SwapTransition>
    );
    const rules = vars(container.firstElementChild!);

    expect(rules).toContain('--swap-dx:24px');
    expect(rules).toContain('--swap-dy:0px');
    // `none`, not merely unset: the property inherits, so a nested swap must
    // not pick up a blurred ancestor's filter.
    expect(rules).toContain('--swap-blur:none');
  });

  it('moves the travel to the vertical axis and blurs when asked', () => {
    const { container } = wrap(
      <SwapTransition transitionKey="a" axis="y" distance={4} blur>
        <div>first</div>
      </SwapTransition>
    );
    const rules = vars(container.firstElementChild!);

    expect(rules).toContain('--swap-dx:0px');
    expect(rules).toContain('--swap-dy:4px');
    expect(rules).toContain('--swap-blur:blur(4px)');
  });
});

describe('SwapTransition under re-renders during the exit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const ui = (step: string, text = step) => (
    <ChakraProvider value={system}>
      <SwapTransition transitionKey={step}>
        <div>{text}</div>
      </SwapTransition>
    </ChakraProvider>
  );
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it('finishes the exit while the parent keeps re-rendering', () => {
    // The regression: every commit restarted the exit timer, so a parent that
    // re-rendered faster than the exit (a streaming reply) held the outgoing
    // content on screen, faded out and `aria-hidden`, until it stopped.
    const { rerender } = render(ui('one'));
    rerender(ui('two', 'two 0'));

    for (let i = 1; i <= 4; i += 1) {
      tick(50);
      rerender(ui('two', `two ${i}`));
    }

    expect(screen.queryByText('one')).not.toBeInTheDocument();
    expect(screen.getByText('two 4').parentElement).not.toHaveAttribute(
      'aria-hidden'
    );
  });

  it('leaves on time and lands on the latest key when the key changes again mid-exit', () => {
    const { rerender } = render(ui('one'));
    for (const step of ['two', 'three', 'four', 'five']) {
      rerender(ui(step));
      tick(50);
    }

    expect(screen.queryByText('one')).not.toBeInTheDocument();
    tick(200);
    expect(screen.getByText('five')).toBeInTheDocument();
  });

  it('starts a new exit when the key changes in the render that ends one', () => {
    // The timer's update and the parent's land in one render, so the box goes
    // from exiting to exiting. The second exit still needs its own timer.
    const { rerender } = render(ui('one'));
    rerender(ui('two'));
    act(() => {
      vi.advanceTimersByTime(150);
      rerender(ui('three'));
    });
    tick(200);

    expect(screen.getByText('three').parentElement).not.toHaveAttribute(
      'aria-hidden'
    );
  });
});
