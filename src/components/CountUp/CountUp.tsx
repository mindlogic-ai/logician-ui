import {
  CSSProperties,
  ForwardedRef,
  forwardRef,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { chakra, VisuallyHidden } from '@chakra-ui/react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cubicBezier } from '@/utils/cubicBezier';

import { MOTION_DURATION_MS, MOTION_STAGGER_MAX } from '../../theme/motion';
import { changedDigits } from './CountUp.digits';
import { digitIn, digitStill } from './CountUp.styles';
import { CountUpProps } from './CountUp.types';

/** Comma-grouped, which is what a balance is read as. */
const groupDigits = (n: number) => Math.round(n).toLocaleString('en-US');

const ease = cubicBezier('emphasized');

/**
 * Counts a number up to `to` — for a balance that just grew, a total that just
 * settled, a KPI that just refreshed.
 *
 * The only thing in the motion layer that CSS cannot animate at all: a number
 * is text, and text content is not an animatable property. So this interpolates
 * in JavaScript — and then reads the *same* curve CSS would have used, through
 * {@link cubicBezier}, rather than inventing an ease-out for the occasion.
 *
 * `motion.slower` is the default and is the top of the response scale on
 * purpose. FactChat's purchase modal counts for 1500ms after a 1000ms delay,
 * which is two and a half seconds of a modal that has already told the reader
 * the answer in its heading. A count-up is a flourish on a number that is
 * already known; past ~700ms it stops reading as earned and starts reading as
 * something to wait out.
 *
 * Under reduced motion the final value renders immediately — the number is the
 * information, and the count is the decoration.
 *
 * **Renders a single `<span>` and wraps nothing.** The other primitives here put
 * a wrapper around their children; this one takes no children and *is* the
 * element, so it drops into running text or a heading with nothing in between.
 *
 * ## `mode="digits"`
 *
 * The other way a number can arrive: instead of counting through every value
 * in between, the new value is shown at once and **only the digits that
 * changed** drop into place, right to left, one stagger step apart. It suits a
 * balance that jumps by a round amount (12,480 → 32,480 moves one digit, where
 * a count would roll all five), and a number that changes often enough that
 * counting every time would be noise.
 *
 * Each character becomes its own `<span>`, and the whole number is also
 * rendered once in a visually hidden span, with the per-character spans
 * hidden from assistive tech — otherwise a screen reader spells the balance
 * out one digit at a time. `format` is kept, and `tabular-nums` keeps every
 * digit the same width so the number does not shuffle as digits change.
 *
 * ```tsx
 * <CountUp from={previousBalance} to={balance} />
 * <CountUp to={balance} mode="digits" />
 * ```
 */
export const CountUp = forwardRef(
  (
    {
      to,
      from,
      durationMs = MOTION_DURATION_MS.slower,
      delayMs = 0,
      format = groupDigits,
      onEnd,
      mode = 'tween',
      ...rest
    }: CountUpProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => {
    // The same media query the `_motionReduce` condition compiles to, so the JS
    // branch and the CSS branch cannot drift.
    const reduced = usePrefersReducedMotion();

    // The displayed value lives in a ref and paints through a forced render, so
    // the ~60 frames of a count do not each rebuild the subtree. Only this node
    // re-renders, and only its text changes.
    const shown = useRef(from ?? to);
    const [, repaint] = useReducer((n: number) => n + 1, 0);

    // Read inside the effect rather than listed as dependencies: a caller that
    // rebuilds `format` inline every render would otherwise restart the count
    // on every parent render.
    const latest = useRef({ format, onEnd, durationMs, delayMs });
    latest.current = { format, onEnd, durationMs, delayMs };

    const digits = mode === 'digits';

    // Digits mode: the text that is on screen, which of its characters changed
    // from the text before it, and how many swaps there have been. Updated
    // during render rather than in an effect — the same pattern
    // SwapTransition uses — so the new digits and their animation land in the
    // same commit, and StrictMode's second render sees the same answer.
    const text = format(to);
    const [swap, setSwap] = useState(() => {
      const before = from === undefined ? null : format(from);
      return {
        text,
        changed: changedDigits(before, text),
        play: before !== null && before !== text ? 1 : 0,
      };
    });
    if (digits && swap.text !== text) {
      setSwap({
        text,
        changed: changedDigits(swap.text, text),
        play: swap.play + 1,
      });
    }
    const changedCount = swap.changed.filter(Boolean).length;

    // `onEnd` for digits mode: once the last changed digit has landed.
    useEffect(() => {
      if (!digits) return;
      if (swap.play === 0 || changedCount === 0) {
        latest.current.onEnd?.();
        return;
      }
      // Under reduced motion the changed digits fade in together, with no
      // stagger (see `digitIn`), so the number has landed one `slow` in.
      const stagger = reduced
        ? 0
        : Math.min(changedCount - 1, MOTION_STAGGER_MAX) *
          MOTION_DURATION_MS.staggerStep;
      const timer = setTimeout(
        () => latest.current.onEnd?.(),
        latest.current.delayMs + MOTION_DURATION_MS.slow + stagger
      );
      return () => clearTimeout(timer);
    }, [digits, swap.play, changedCount, reduced]);

    useEffect(() => {
      // Digits mode shows the value at once; there is nothing to count.
      if (digits) {
        shown.current = to;
        return;
      }
      const start = shown.current;
      if (reduced || start === to) {
        shown.current = to;
        repaint();
        latest.current.onEnd?.();
        return;
      }

      const { durationMs: ms, delayMs: delay } = latest.current;
      let frame = 0;
      let began = 0;

      const step = (now: number) => {
        if (!began) began = now;
        const elapsed = now - began - delay;

        if (elapsed < 0) {
          frame = requestAnimationFrame(step);
          return;
        }
        if (elapsed >= ms) {
          shown.current = to;
          repaint();
          latest.current.onEnd?.();
          return;
        }

        shown.current = start + (to - start) * ease(elapsed / ms);
        repaint();
        frame = requestAnimationFrame(step);
      };

      frame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(frame);
      // `from` is a starting value, not a target: changing it mid-count would
      // restart from a number the reader never saw. Later counts pick up from
      // wherever the last one landed, which is what makes a second reward read
      // as adding to the first.
    }, [to, reduced, digits]);

    if (digits) {
      const chars = [...swap.text];
      // Each changed digit's place in the deal, counted from the right so the
      // units go first.
      let dealt = 0;
      const order: number[] = [];
      for (let i = chars.length - 1; i >= 0; i -= 1) {
        order[i] = swap.changed[i] ? dealt++ : -1;
      }

      return (
        <chakra.span ref={ref} fontVariantNumeric="tabular-nums" {...rest}>
          <VisuallyHidden>{swap.text}</VisuallyHidden>
          <chakra.span aria-hidden>
            {chars.map((char, i) => {
              const fromRight = chars.length - 1 - i;
              const moving = swap.play > 0 && swap.changed[i];
              return (
                <chakra.span
                  // A changed digit gets a new key per swap, which remounts it
                  // and so replays `digit-in`; an unchanged one keeps its key
                  // and stays still.
                  key={moving ? `${fromRight}-${swap.play}` : fromRight}
                  css={moving ? digitIn : digitStill}
                  style={
                    moving
                      ? ({
                          '--digit-index': order[i],
                          '--digit-delay': `${delayMs}ms`,
                        } as CSSProperties)
                      : undefined
                  }
                >
                  {char}
                </chakra.span>
              );
            })}
          </chakra.span>
        </chakra.span>
      );
    }

    return (
      <chakra.span ref={ref} fontVariantNumeric="tabular-nums" {...rest}>
        {format(shown.current)}
      </chakra.span>
    );
  }
);

CountUp.displayName = 'CountUp';
