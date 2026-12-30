import { useEffect, useLayoutEffect, useRef } from 'react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { type SpringConfig, type SpringMotion, springTo } from '@/utils/spring';

import { useBottomSheetContext } from './BottomSheetContext';

/** The finger's speed is read over this long before it lets go, in ms. */
const VELOCITY_WINDOW_MS = 80;
const ANIMATION_ID = 'sheet-spring';
/** A sheet closer than this to its resting place is not worth catching, in px. */
const CATCH_MIN_PX = 8;
/** The flick speed, and how far ahead of itself it counts, that zag uses. */
const FLICK_VELOCITY = 400;
const FLICK_REACH_S = 0.4;
const MAX_FLICK_VELOCITY = 4000;
/** What zag never starts a drag from, plus the close button. */
const NOT_CATCHABLE =
  '[data-no-drag], [data-part=close-trigger], input, textarea, select, [role=slider], [contenteditable]:not([contenteditable=false])';
/**
 * A close nobody dragged: the button, Escape, the overlay. There is no finger
 * to follow, so it leaves in under 200ms.
 */
const LEAVE: SpringConfig = { stiffness: 2025, damping: 90, mass: 1 };

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const canAnimate = () =>
  typeof Element !== 'undefined' &&
  'animate' in Element.prototype &&
  'getAnimations' in Element.prototype;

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

/** Offset of a snap point in px below fully open, resolved the way zag does. */
const snapOffset = (el: HTMLElement, snapPoint: number | string) => {
  const root = el.ownerDocument.documentElement;
  const value = Number.parseFloat(String(snapPoint));
  let height = value;
  if (typeof snapPoint === 'string') {
    if (snapPoint.trim().endsWith('rem')) {
      height = value * Number.parseFloat(getComputedStyle(root).fontSize);
    }
  } else if (value <= 1) {
    height = value * root.clientHeight;
  }
  return Math.max(0, el.offsetHeight - height);
};

/** A list scrolled down from its top keeps the finger, as in zag's own drags. */
const isInScrolledList = (target: Element, sheet: HTMLElement) => {
  for (
    let node: Element | null = target;
    node && sheet.contains(node);
    node = node.parentElement
  ) {
    if (node.scrollTop > 0) return true;
  }
  return false;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Moves the sheet between its resting places on a spring that starts at the
 * finger's speed, and lets a finger catch it on the way.
 *
 * zag keeps every ordinary drag: when it starts, which snap point it ends on,
 * whether it closes. It writes its position to `transform` and jumps there the
 * moment the finger lifts. This hook hides the jump: it puts the difference on
 * `translate` (the two compose) and springs that difference to zero.
 *
 * A caught sheet is the exception. zag measures a drag from the resting place,
 * not from where the sheet is, so a drag that starts by catching it is handled
 * here from start to end, by zag's own rules.
 *
 * Returns `false` where the recipe's own transitions should run instead: under
 * reduced motion, without `Element.animate`, or for a sheet swiped sideways.
 */
export const useSheetSpring = (
  el: HTMLElement | null,
  /** Whether a drag may start from the sheet itself, not only the grabber. */
  draggable: boolean
): boolean => {
  const drawer = useBottomSheetContext();
  const isReduced = usePrefersReducedMotion();
  const enabled =
    !isReduced && drawer.swipeDirection === 'down' && canAnimate();

  const running = useRef<Running | null>(null);
  const caught = useRef<{
    fingerY: number;
    from: number;
    moved: boolean;
    /** Keeps the scrim as dark as it was when the sheet was caught. */
    scrimScale: number;
  } | null>(null);
  const samples = useRef<{ time: number; y: number }[]>([]);
  const last = useRef({
    el: null as HTMLElement | null,
    open: false,
    dragging: false,
    /** Offset of the snap point it rests on. */
    rest: 0,
  });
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
   * seen, zag and the recipe have already reset the scrim's own opacity. At
   * rest and while dragged it is zag's fade, by distance from the resting place.
   */
  const scrimAt = (sheet: HTMLElement, y: number, rest: number) => {
    if (running.current) return running.current.scrimAt(y);
    const fade = 1 - clamp01(Math.abs(y - rest) / (sheet.offsetHeight || 1));
    return clamp01(fade * (caught.current?.scrimScale ?? 1));
  };

  /** Puts a caught sheet at `y`, whatever offset zag has it at. */
  const hold = (sheet: HTMLElement, y: number) => {
    sheet.style.translate = `0 ${y - machineOffset(sheet)}px`;
    const scrim = backdrop();
    if (scrim)
      scrim.style.opacity = String(scrimAt(sheet, y, last.current.rest));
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
    {
      closing = false,
      rest = last.current.rest,
      spring,
    }: { closing?: boolean; rest?: number; spring?: SpringConfig } = {}
  ) => {
    const scrim = backdrop();
    const isEntering =
      !closing && !running.current && from >= sheet.offsetHeight;
    const scrimFrom = isEntering ? 0 : scrimAt(sheet, from, rest);
    const scrimTo = closing ? 0 : 1;
    stop(sheet);
    letGo(sheet);

    // Passing fully open would lift the sheet off the bottom edge.
    const motion = springTo({ from, to, velocity, overshoot: closing, spring });
    const base = machineOffset(sheet);
    const options: KeyframeAnimationOptions = {
      id: ANIMATION_ID,
      duration: motion.duration,
      // Closed, it stays off screen until presence unmounts it.
      fill: closing ? 'forwards' : 'none',
    };
    // Turns the CSS fade off, as `data-sprung` on the content does for its slide.
    if (scrim) scrim.dataset.sprung = '';
    const animation = sheet.animate(
      { translate: motion.frames.map((y) => `0 ${y - base}px`) },
      options
    );
    const opacityAt = (y: number) =>
      scrimFrom +
      (scrimTo - scrimFrom) *
        (from === to ? 1 : clamp01((y - from) / (to - from)));
    scrim?.animate({ opacity: motion.frames.map(opacityAt) }, options);
    // Presence reports the entrance done, and unmounts each part, when its CSS
    // keyframe ends, so that keyframe has to last as long as the spring does.
    [sheet, scrim].forEach((part) => {
      if (part) {
        part.style.animationDuration =
          closing || isEntering ? `${motion.duration}ms` : '';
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
    // Keeps one from before the window, so a flick with a single move in it
    // still has something to be measured against.
    const firstRecent = samples.current.findIndex(
      (s) => time - s.time <= VELOCITY_WINDOW_MS
    );
    const kept =
      firstRecent === -1
        ? samples.current.slice(-1)
        : samples.current.slice(Math.max(0, firstRecent - 1));
    samples.current = [...kept, { time, y }];
  };

  const lastSample = () => samples.current[samples.current.length - 1];

  /** 0 once the finger has rested for the whole window. */
  const releaseVelocity = () => {
    const now = performance.now();
    const end = lastSample();
    if (!end || now - end.time > VELOCITY_WINDOW_MS) return 0;
    const recent = samples.current.filter(
      (s) => now - s.time <= VELOCITY_WINDOW_MS
    );
    const first = recent.length > 1 ? recent[0] : samples.current[0];
    if (!first || end.time - first.time < 1) return 0;
    return ((end.y - first.y) / (end.time - first.time)) * 1000;
  };

  // After every commit, because zag moves the sheet by re-rendering it: the
  // jump to hide is whatever this commit changed, and it has to be hidden
  // before the browser paints.
  useIsomorphicLayoutEffect(() => {
    const before = last.current;
    if (!el || !enabled) {
      if (el && before.el === el && (running.current || caught.current)) {
        // Reduced motion came on mid-move: hand the sheet back to the recipe.
        stop(el);
        letGo(el);
        el.style.animationDuration = '';
      }
      const scrim = backdrop();
      if (scrim) {
        scrim.style.animationDuration = '';
        delete scrim.dataset.sprung;
      }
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

    // Under a finger the sheet is where the finger left it; else on its spring.
    const isHeld = wasDragging || caught.current !== null;
    const at = () => {
      const y = lastSample()?.y;
      return isHeld && y !== undefined
        ? { y, velocity: releaseVelocity() }
        : read(el);
    };

    if (!drawer.open) {
      if (!wasOpen) return;
      const { y, velocity } = at();
      run(el, y, el.offsetHeight, velocity, {
        closing: true,
        rest: before.rest,
        spring: isHeld ? undefined : LEAVE,
      });
    } else if (!wasOpen) {
      // Reopened while it was closing, it turns round where it is.
      const { y, velocity } =
        isSame && running.current
          ? read(el)
          : { y: el.offsetHeight, velocity: 0 };
      run(el, y, offset, velocity);
    } else if (drawer.dragging) {
      if (running.current) stop(el);
      sample(offset);
    } else if (wasDragging || offset !== before.rest) {
      const { y, velocity } =
        isHeld || running.current ? at() : { y: before.rest, velocity: 0 };
      run(el, y, offset, velocity, { rest: before.rest });
    }
  });

  const onDown = (event: PointerEvent) => {
    if (!el || caught.current || !last.current.open || event.button !== 0) {
      return;
    }
    const target = event.target as Element;
    const { y } = read(el);
    samples.current = [];
    sample(y);
    const isAway = Math.abs(y - last.current.rest) >= CATCH_MIN_PX;
    if (!running.current || !isAway || target.closest(NOT_CATCHABLE)) return;
    if (!draggable && !target.closest('[data-part=grabber]')) return;
    if (isInScrolledList(target, el)) return;
    // Keeps zag from starting a drag of its own (see above).
    event.stopPropagation();
    const shade = scrimAt(el, y, last.current.rest);
    stop(el);
    const ownShade = scrimAt(el, y, last.current.rest);
    caught.current = {
      fingerY: event.clientY,
      // Above fully open it is already resisted; the finger is further along.
      from: y < 0 ? -(y * y) : y,
      moved: false,
      scrimScale: ownShade > 0 ? shade / ownShade : 1,
    };
    hold(el, y);
  };

  const onMove = (event: PointerEvent | TouchEvent) => {
    const fingerY = pointY(event);
    if (!el || !caught.current || fingerY === undefined) return;
    // The sheet has this finger, so the list under it must not scroll too.
    if ('touches' in event && event.cancelable) event.preventDefault();
    const y = caught.current.from + fingerY - caught.current.fingerY;
    caught.current.moved ||= fingerY !== caught.current.fingerY;
    // Past fully open it resists the way zag's own drag does.
    const placed = y < 0 ? -Math.sqrt(-y) : y;
    hold(el, placed);
    sample(placed);
  };

  /** Sends a caught sheet where zag would send one dropped at this spot. */
  const onUp = (isCancelled: boolean) => {
    if (!el || !caught.current) return;
    const { rest } = last.current;
    const y = lastSample()?.y ?? rest;
    if (isCancelled || !caught.current.moved) {
      // Touched, not dragged: it goes on to where it was going.
      run(el, y, rest, 0);
      return;
    }
    const velocity = releaseVelocity();
    const reach =
      Math.abs(velocity) >= FLICK_VELOCITY
        ? Math.min(
            MAX_FLICK_VELOCITY,
            Math.max(-MAX_FLICK_VELOCITY, velocity)
          ) * FLICK_REACH_S
        : 0;
    const aim = Math.max(0, y + reach);
    const snapPoints = drawer.snapPoints.length ? drawer.snapPoints : [1];
    const nearest = snapPoints
      .map((value) => ({ value, offset: snapOffset(el, value) }))
      .reduce((a, b) =>
        Math.abs(b.offset - aim) < Math.abs(a.offset - aim) ? b : a
      );
    const isClosing =
      Math.abs(el.offsetHeight - aim) < Math.abs(nearest.offset - aim);

    if (isClosing) drawer.setOpen(false);
    else if (nearest.value !== drawer.snapPoint) {
      drawer.setSnapPoint(nearest.value);
    } else {
      run(el, y, rest, velocity);
      return;
    }
    // The commit that follows springs it from here. If the owner turned the
    // close down there is none, and the sheet goes back to where it rests.
    const held = caught.current;
    setTimeout(() => {
      if (caught.current === held && el.isConnected) {
        run(el, y, last.current.rest, 0);
      }
    }, VELOCITY_WINDOW_MS);
  };

  const handlers = useRef({ onDown, onMove, onUp });
  handlers.current = { onDown, onMove, onUp };

  useEffect(() => {
    if (!el || !enabled) return undefined;
    const doc = el.ownerDocument;
    const down = (event: PointerEvent) => handlers.current.onDown(event);
    const up = () => handlers.current.onUp(false);
    const cancel = () => handlers.current.onUp(true);
    // Touch is followed through touch events: the browser cancels a touch's
    // pointer events as soon as it takes the gesture for a scroll.
    const touchMove = (event: TouchEvent) => handlers.current.onMove(event);
    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') handlers.current.onMove(event);
    };
    const pointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') up();
    };
    const pointerCancel = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') cancel();
    };
    const listening = new AbortController();
    const options = { capture: true, signal: listening.signal };
    el.addEventListener('pointerdown', down, options);
    doc.addEventListener('pointermove', pointerMove, options);
    doc.addEventListener('pointerup', pointerUp, options);
    doc.addEventListener('pointercancel', pointerCancel, options);
    doc.addEventListener('touchmove', touchMove, {
      ...options,
      passive: false,
    });
    doc.addEventListener('touchend', up, options);
    doc.addEventListener('touchcancel', cancel, options);
    return () => listening.abort();
  }, [el, enabled]);

  // Not before the panel is mounted, so the first client render is the server's.
  return enabled && el !== null;
};
