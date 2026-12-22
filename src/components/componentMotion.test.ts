import { describe, expect, it } from 'vitest';

import { keyframes } from '../theme/motion';
import { activityRunning } from './ActivityBorder/ActivityBorder.styles';
import { checkmarkDraw } from './Checkbox/Checkbox.styles';
import { contentIn, fallbackOut } from './ContentSwap/ContentSwap.styles';
import { digitIn } from './CountUp/CountUp.styles';
import { dragPreview } from './DragPreview/DragPreview.styles';
import { iconCrossfadeGlyph, iconRotate } from './IconSwap/IconSwap.styles';
import { clearDissolve } from './Input/Input.styles';
import { growFromTrigger } from './Menu/Menu.styles';
import { modalAnimation } from './Modal/Modal.styles';
import { indeterminateSweep } from './ProgressBar/ProgressBar.styles';
import { dotPop } from './Radio/Radio.styles';
import { seeMoreArrowNudge } from './SeeMoreButton/SeeMoreButton.styles';
import { indicatorTravel } from './SegmentedControl/SegmentedControl.styles';
import { shimmerSweep } from './ShimmerText/ShimmerText.styles';
import { spinAnimation } from './Spinner/Spinner.styles';
import {
  successLabelIn,
  successMarkIn,
  successOut,
} from './SuccessMark/SuccessMark.styles';
import { toastMotion } from './Toast/Toast.styles';

/**
 * The six motions that are one component's own business rather than shared
 * vocabulary. They left `theme/animationStyles` because nothing else picks
 * them, but the guarantees that made the vocabulary trustworthy have to travel
 * with them — otherwise "move it into the component" quietly means "stop
 * checking it".
 *
 * These assert on the style objects rather than on rendered CSS: what moved is
 * the *composition*, and the composition is what can rot. The rendered-output
 * checks that prove a preset actually reaches its element still live next to
 * the components that own them.
 */
const REDUCE = '_motionReduce';

/** Every local motion, and whether it is a loop (which turns off differently). */
const LOCAL = [
  { name: 'spinAnimation', style: spinAnimation, loop: true },
  { name: 'indeterminateSweep', style: indeterminateSweep, loop: true },
  { name: 'checkmarkDraw', style: checkmarkDraw, loop: false },
  { name: 'dotPop', style: dotPop, loop: false },
  { name: 'indicatorTravel', style: indicatorTravel, loop: false },
  // The motion pack (BZ-6816).
  { name: 'shimmerSweep', style: shimmerSweep, loop: true },
  { name: 'activityRunning', style: activityRunning, loop: true },
  { name: 'digitIn', style: digitIn, loop: false },
  { name: 'clearDissolve', style: clearDissolve, loop: false },
  { name: 'iconRotate', style: iconRotate, loop: false },
  { name: 'iconCrossfadeGlyph', style: iconCrossfadeGlyph, loop: false },
  { name: 'successMarkIn', style: successMarkIn, loop: false },
  { name: 'successLabelIn', style: successLabelIn, loop: false },
  { name: 'successOut', style: successOut, loop: false },
  { name: 'fallbackOut', style: fallbackOut, loop: false },
  { name: 'contentIn', style: contentIn, loop: false },
  { name: 'seeMoreArrowNudge', style: seeMoreArrowNudge, loop: false },
  { name: 'toastMotion', style: toastMotion, loop: false },
  { name: 'growFromTrigger', style: growFromTrigger, loop: false },
  { name: 'dragPreview', style: dragPreview, loop: false },
] as const;

describe('component-local motion', () => {
  it('every one of them still answers reduced motion', () => {
    // The policy that was structural in the theme stays structural here: a
    // component that animates and forgets the guard fails on the day it is
    // written, not the day someone reports the dizziness.
    LOCAL.forEach(({ name, style }) => {
      expect(style, name).toHaveProperty(REDUCE);
    });
  });

  it('no loop turns itself off by zeroing its duration', () => {
    // A finite transition can be zeroed because its end state survives. A loop
    // has no end state: zeroing parks the element at an arbitrary frame — a
    // spinner stuck at some angle reads as a hung request, not a working one.
    LOCAL.filter((l) => l.loop).forEach(({ name, style }) => {
      const reduced = style[REDUCE] as Record<string, unknown>;
      expect(reduced.animationDuration, name).not.toBe('motion.instant');
    });
  });

  it('keeps the spinner turning, slower, because it is the signal', () => {
    const reduced = spinAnimation[REDUCE] as Record<string, unknown>;
    // Still an animation, still infinite — only the rate changed.
    expect(reduced.animationName).toBeUndefined();
    expect(reduced.animationDuration).toBe('motion.loop.sweep');
    expect(spinAnimation.animationDuration).toBe('motion.loop.turn');
  });

  it('stops the indeterminate bar, whose signal lives in the surrounding UI', () => {
    expect(
      (indeterminateSweep[REDUCE] as Record<string, unknown>).animationName
    ).toBe('none');
  });

  it('turns both seamless loops at a constant rate', () => {
    // A rotation and a track crossing both return to their own start. Easing
    // decelerates into the last frame and accelerates out of the first, which
    // are the same position — so the eye catches a stutter once per cycle.
    [spinAnimation, indeterminateSweep].forEach((style) =>
      expect(style.animationTimingFunction).toBe('linear')
    );
  });

  it('names Chakra keyframes rather than redefining them', () => {
    // Redefining a keyframe we did not author replaces it for every Chakra
    // component that reads it by name.
    expect(spinAnimation.animationName).toBe('spin');
  });

  it('leaves the Modal owning its movement and nothing else', () => {
    // The clock comes from `presence`; only the two names are local. A
    // duration here would be the asymmetry policy drifting out of reach of the
    // test that enforces it.
    expect(modalAnimation).toEqual({
      _open: { animationName: 'modal-in' },
      _closed: { animationName: 'modal-out' },
    });
  });

  it('reaches the Ark indicator through custom properties, not style props', () => {
    // Ark inlines this part's `transition-*`, and an inline declaration beats
    // any class — the two custom properties are the only seam left.
    expect(indicatorTravel).toHaveProperty('--transition-duration');
    expect(indicatorTravel).toHaveProperty('--transition-timing-function');
    expect(indicatorTravel).not.toHaveProperty('transitionDuration');
  });

  it('restores what the checkmark draw presupposes', () => {
    // The dash pattern is what hides the tick before it is stroked; leaving it
    // on under reduced motion would leave a dashed checkmark.
    const reduced = checkmarkDraw[REDUCE] as Record<
      string,
      Record<string, unknown>
    >;
    expect(reduced['& polyline, & path'].strokeDasharray).toBe('none');
    expect(reduced['& polyline, & path'].animation).toBe('none');
  });
});

type Styles = Record<string, unknown>;
const reducedOf = (style: Styles) => style[REDUCE] as Styles;

describe('motion pack (BZ-6816)', () => {
  it('shakes with a swing that shrinks every time, in both alternating names', () => {
    // The two names must stay byte-identical — the replay trick alternates
    // between them — and the amplitude must fall at every stop, or the
    // shake reads as a wobble rather than as something settling.
    expect(keyframes['shake-x']).toEqual(keyframes['shake-x-alt']);
    const factors = Object.entries(keyframes['shake-x'])
      .filter(([stop]) => stop !== '0%, 100%')
      .map(([, frame]) => {
        const m = /\* (-?[\d.]+)\)/.exec(frame.translate);
        return Math.abs(Number(m ? m[1] : 1));
      });
    expect(factors).toEqual([1, 0.85, 0.6, 0.4, 0.2, 0.07]);
  });

  it('keeps filter out of the unblurred entrance and swap entirely', () => {
    // A keyframe that names `filter` animates it even when the blur is off,
    // stripping a caller's own filter for the length of the animation; and
    // `blur(0px)` would still promote the element to its own layer.
    for (const name of ['appear-in', 'swap-in', 'swap-out'] as const) {
      const frames = Object.values(keyframes[name]);
      frames.forEach((f) => expect(f, name).not.toHaveProperty('filter'));
    }
    expect(keyframes['swap-in-blur'].from.filter).toBe(
      'var(--swap-blur, none)'
    );
    expect(keyframes['swap-out-blur'].to.filter).toBe('var(--swap-blur, none)');
    expect(keyframes['appear-in-blur'].from.filter).toBe(
      'var(--appear-blur, none)'
    );
    // Same movement as the plain names, only the filter added.
    expect(keyframes['swap-in-blur'].to).toEqual(keyframes['swap-in'].to);
    expect(keyframes['appear-in-blur'].to).toEqual(keyframes['appear-in'].to);
  });

  it('stops both new loops under reduced motion rather than zeroing them', () => {
    expect(reducedOf(shimmerSweep).animation).toBe('none');
    expect(reducedOf(shimmerSweep).color).toBe('var(--shimmer-base)');
    const ring = reducedOf(activityRunning)._before as Styles;
    expect(ring.animation).toBe('none');
    expect(ring.bg).toBe('secondary.fg');
  });

  it('turns both new loops at a constant rate', () => {
    expect(shimmerSweep.animationTimingFunction).toBe('linear');
    expect((activityRunning._before as Styles).animationTimingFunction).toBe(
      'linear'
    );
  });

  it('keeps the toast fade, and exits it faster than it enters', () => {
    const closed = (toastMotion._closed as Styles).transition as string;
    expect(toastMotion.transition).toContain('motion-base');
    expect(closed).toContain('durations-fast');
    expect(closed).not.toContain('motion-base');
    // Reduced motion interpolates opacity only: the toast fades, it does
    // not travel.
    const reduced = reducedOf(toastMotion);
    expect(reduced.transition).toMatch(/^opacity /);
    const reducedClosed = (reduced._closed as Styles).transition as string;
    expect(reducedClosed).toMatch(/^opacity /);
    // ...and on the way out the position jumps only once the fade is done,
    // so the fade plays where the toast is rather than off-screen.
    expect(reducedClosed).toContain(
      'translate 0s var(--chakra-durations-fast) linear'
    );
  });

  it('exits the crossfaded glyph on the short clock', () => {
    const hidden = iconCrossfadeGlyph['&[data-hidden]'] as Styles;
    expect(iconCrossfadeGlyph.transitionDuration).toBe('motion.base');
    expect(hidden.transitionDuration).toBe('fast');
    // The more specific hidden rule needs its own reduced branch, or it would
    // keep its `fast` clock over the base reduced rule.
    expect(
      (reducedOf(iconCrossfadeGlyph)['&[data-hidden]'] as Styles)
        .transitionDuration
    ).toBe('motion.instant');
  });

  it('keeps only the fade of the clear dissolve under reduced motion', () => {
    const reduced = reducedOf(clearDissolve)['&[data-clearing]'] as Styles;
    expect(reduced['--clear-blur']).toBe('0px');
    expect(reduced['--clear-tracking']).toBe('0em');
    expect(reduced['--clear-drift']).toBe('0px');
  });

  it('fades changed digits in place, without the deal, under reduced motion', () => {
    expect(reducedOf(digitIn).animationName).toBe('fade-in');
    expect(reducedOf(digitIn).animationDelay).toBe('var(--digit-delay, 0ms)');
  });

  it('swaps placeholder for content plainly under reduced motion', () => {
    expect(reducedOf(fallbackOut).animationName).toBe('none');
    expect(reducedOf(contentIn).animationName).toBe('none');
  });

  it('drops the success stamp to a fade and shows the tick whole', () => {
    const reduced = reducedOf(successMarkIn);
    expect(reduced['--appear-scale']).toBe('1');
    expect(reduced['--appear-blur']).toBe('none');
    expect((reduced['& polyline, & path'] as Styles).strokeDasharray).toBe(
      'none'
    );
  });

  it('keeps the menu grow on a plain fade under reduced motion', () => {
    const reduced = reducedOf(growFromTrigger);
    expect(
      ((reduced._open as Styles)['&[data-placement]'] as Styles).animationName
    ).toBe('fade-in');
    expect(
      ((reduced._closed as Styles)['&[data-placement]'] as Styles).animationName
    ).toBe('fade-out');
  });
});
