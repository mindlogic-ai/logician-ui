import { useEffect, useLayoutEffect, useRef } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { type SpringMotion, springTo } from '@/utils/spring';

import { useBottomSheetContext } from './BottomSheetContext';

/** The finger's speed is read over this long before it lets go, in ms. */
const VELOCITY_WINDOW_MS = 80;
const ANIMATION_ID = 'sheet-spring';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const canAnimate = () =>
  typeof Element !== 'undefined' && 'animate' in Element.prototype;

/** Where zag has put the sheet, in px below fully open. */
const machineOffset = (el: HTMLElement) =>
  Number.parseFloat(el.style.getPropertyValue('--drawer-translate-y')) || 0;

const pointY = (event: PointerEvent | TouchEvent) =>
  'touches' in event ? event.touches[0]?.clientY : event.clientY;

interface Running {
  /** Sheet position over time, in px below fully open. */
  motion: SpringMotion;
  animation: Animation;
  /** Scrim opacity while the sheet is at `y`. */
  scrimAt: (y: number) => number;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Moves the sheet between its resting places on a spring that starts at the
 * finger's speed, and lets a finger catch it on the way.
 *
 * zag keeps the gesture: when a drag starts, which snap point it ends on,
 * whether it closes. It writes its position to `transform` and jumps there the
 * moment the finger lifts. This hook hides the jump: it puts the difference on
 * `translate` (the two compose) and springs that difference to zero.
 *
 * Returns `false` where the recipe's own transitions should run instead: under
 * reduced motion, or without `Element.animate`.
 */
export const useSheetSpring = (
  el: HTMLElement | null,
  /** Whether a drag may start from the sheet itself, not only the grabber. */
  draggable: boolean
): boolean => {
  const drawer = useBottomSheetContext();
  const isReduced = usePrefersReducedMotion();
  const enabled = !isReduced && canAnimate();

  const running = useRef<Running | null>(null);
  const caught = useRef<{ fingerY: number; from: number } | null>(null);
  const samples = useRef<{ time: number; y: number }[]>([]);
  const last = useRef({
    el: null as HTMLElement | null,
    open: false,
    dragging: false,
    /** Offset of the snap point it rests on. */
    rest: 0,
  });
  /** The rest offset at which the scrim is at full strength. */
  const scrimRest = useRef(0);

  const backdrop = () => {
    const { id } = drawer.getBackdropProps() as { id?: string };
    return (id && el?.ownerDocument.getElementById(id)) || null;
  };

  /** Where the sheet is on screen now, and how fast it is going. */
  const read = (sheet: HTMLElement) => {
    const run = running.current;
    if (!run) return { y: machineOffset(sheet), velocity: 0 };
    const ms =
      run.animation.playState === 'finished'
        ? run.motion.duration
        : Number(run.animation.currentTime ?? 0);
    return { y: run.motion.at(ms), velocity: run.motion.velocityAt(ms) };
  };

  const stop = (sheet: HTMLElement) => {
    running.current = null;
    [sheet, backdrop()].forEach((part) =>
      part?.getAnimations().forEach((animation) => {
        if (animation.id === ANIMATION_ID) animation.cancel();
      })
    );
  };

  /**
   * Worked out from the sheet, not read off the scrim: by the time a commit is
   * seen, zag and the recipe have already reset the scrim's own opacity.
   */
  const scrimAt = (sheet: HTMLElement, y: number) => {
    if (running.current) return running.current.scrimAt(y);
    const range = sheet.offsetHeight - scrimRest.current;
    return range > 0 ? 1 - clamp01((y - scrimRest.current) / range) : 1;
  };

  /** Puts a caught sheet at `y`, whatever offset zag has it at. */
  const hold = (sheet: HTMLElement, y: number) => {
    sheet.style.translate = `0 ${y - machineOffset(sheet)}px`;
    const scrim = backdrop();
    if (scrim) scrim.style.opacity = String(scrimAt(sheet, y));
  };

  const letGo = (sheet: HTMLElement) => {
    caught.current = null;
    sheet.style.translate = '';
    const scrim = backdrop();
    if (scrim) scrim.style.opacity = '';
  };

  const run = (
    sheet: HTMLElement,
    from: number,
    to: number,
    velocity: number,
    closing: boolean
  ) => {
    const scrim = backdrop();
    const scrimFrom = scrimAt(sheet, from);
    const scrimTo = closing ? 0 : 1;
    stop(sheet);
    letGo(sheet);

    // Passing fully open would lift the sheet off the bottom edge.
    const motion = springTo({ from, to, velocity, overshoot: closing });
    const base = machineOffset(sheet);
    const options: KeyframeAnimationOptions = {
      id: ANIMATION_ID,
      duration: motion.duration,
      // Closed, it stays off screen until presence unmounts it.
      fill: closing ? 'forwards' : 'none',
    };
    const animation = sheet.animate(
      { translate: motion.frames.map((y) => `0 ${y - base}px`) },
      options
    );
    const opacityAt = (y: number) =>
      scrimFrom +
      (scrimTo - scrimFrom) *
        (from === to ? 1 : clamp01((y - from) / (to - from)));
    scrim?.animate({ opacity: motion.frames.map(opacityAt) }, options);
    if (!closing) scrimRest.current = to;
    // Presence unmounts each part when its exit keyframe ends, so that keyframe
    // (hidden under the spring) has to last as long as the spring does.
    [sheet, scrim].forEach((part) => {
      if (part) {
        part.style.animationDuration = closing ? `${motion.duration}ms` : '';
      }
    });

    const current = { motion, animation, scrimAt: opacityAt };
    running.current = current;
    animation.onfinish = () => {
      if (!closing && running.current === current) running.current = null;
    };
  };

  const sample = (y: number) => {
    const time = performance.now();
    samples.current = [
      ...samples.current.filter((s) => time - s.time <= VELOCITY_WINDOW_MS),
      { time, y },
    ];
  };

  const lastSample = () => samples.current[samples.current.length - 1];

  /** 0 once the finger has rested for the whole window. */
  const releaseVelocity = () => {
    const now = performance.now();
    const recent = samples.current.filter(
      (s) => now - s.time <= VELOCITY_WINDOW_MS
    );
    const first = recent[0];
    const end = recent[recent.length - 1];
    if (!first || !end || end.time - first.time < 1) return 0;
    return ((end.y - first.y) / (end.time - first.time)) * 1000;
  };

  // After every commit, because zag moves the sheet by re-rendering it: the
  // jump to hide is whatever this commit changed, and it has to be hidden
  // before the browser paints.
  useIsomorphicLayoutEffect(() => {
    const before = last.current;
    if (!el || !enabled) {
      last.current = { el, open: drawer.open, dragging: false, rest: 0 };
      running.current = null;
      caught.current = null;
      samples.current = [];
      return;
    }

    const offset = machineOffset(el);
    const isSame = before.el === el;
    const wasOpen = isSame && before.open;
    const wasDragging = isSame && before.dragging;
    const isResting = drawer.open && !drawer.dragging;
    last.current = {
      el,
      open: drawer.open,
      dragging: drawer.dragging,
      rest: isResting ? offset : before.rest,
    };

    if (!drawer.open) {
      if (!wasOpen) return;
      const now = read(el);
      const y = wasDragging ? (lastSample()?.y ?? now.y) : now.y;
      const velocity = wasDragging ? releaseVelocity() : now.velocity;
      run(el, y, el.offsetHeight, velocity, true);
    } else if (!wasOpen) {
      // Reopened while it was closing, it turns round where it is.
      const now =
        isSame && running.current
          ? read(el)
          : { y: el.offsetHeight, velocity: 0 };
      run(el, now.y, offset, now.velocity, false);
    } else if (drawer.dragging) {
      if (caught.current) {
        // zag has moved `transform`; put the sheet back under the finger.
        hold(el, lastSample()?.y ?? caught.current.from);
        return;
      }
      if (running.current) stop(el);
      if (!wasDragging) samples.current = [];
      sample(offset);
    } else if (wasDragging) {
      run(el, lastSample()?.y ?? offset, offset, releaseVelocity(), false);
    } else if (offset !== before.rest) {
      const now = running.current ? read(el) : { y: before.rest, velocity: 0 };
      run(el, now.y, offset, now.velocity, false);
    }
  });

  const onDown = (event: PointerEvent) => {
    const target = event.target as Element;
    if (!el || !running.current || !last.current.open || caught.current) return;
    if (!draggable && !target.closest('[data-part=grabber]')) return;
    if (target.closest('[data-part=close-trigger]')) return;
    const { y } = read(el);
    stop(el);
    samples.current = [];
    caught.current = { fingerY: event.clientY, from: y };
    hold(el, y);
  };

  const onMove = (event: PointerEvent | TouchEvent) => {
    const fingerY = pointY(event);
    if (!el || !caught.current || fingerY === undefined) return;
    // The sheet has this finger, so the list under it must not scroll too.
    if ('touches' in event && event.cancelable) event.preventDefault();
    const y = caught.current.from + fingerY - caught.current.fingerY;
    // Past fully open it resists the way zag's own drag does.
    const placed = y < 0 ? -Math.sqrt(-y) : y;
    hold(el, placed);
    sample(placed);
  };

  const onUp = () => {
    // zag ends its own drag, and the effect above takes it from there. A sheet
    // held without one has nothing to end, so it is sent on its way here.
    if (!el || !caught.current || last.current.dragging) return;
    const y = lastSample()?.y ?? caught.current.from;
    run(el, y, machineOffset(el), releaseVelocity(), false);
  };

  const handlers = useRef({ onDown, onMove, onUp });
  handlers.current = { onDown, onMove, onUp };

  useEffect(() => {
    if (!el || !enabled) return undefined;
    const doc = el.ownerDocument;
    const down = (event: PointerEvent) => handlers.current.onDown(event);
    const up = () => handlers.current.onUp();
    // Touch is followed through touch events: the browser cancels a touch's
    // pointer events as soon as it takes the gesture for a scroll.
    const touchMove = (event: TouchEvent) => handlers.current.onMove(event);
    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') handlers.current.onMove(event);
    };
    const pointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') up();
    };
    const listening = new AbortController();
    const options = { capture: true, signal: listening.signal };
    el.addEventListener('pointerdown', down, options);
    doc.addEventListener('pointermove', pointerMove, options);
    doc.addEventListener('pointerup', pointerUp, options);
    doc.addEventListener('pointercancel', pointerUp, options);
    doc.addEventListener('touchmove', touchMove, {
      ...options,
      passive: false,
    });
    doc.addEventListener('touchend', up, options);
    doc.addEventListener('touchcancel', up, options);
    return () => listening.abort();
  }, [el, enabled]);

  return enabled;
};
