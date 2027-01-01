import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The shape of one entry in a Chakra composition slot.
 *
 * Not `defineAnimationStyles`: that helper narrows values to the `animation*`
 * properties, and these presets are mostly `transition*`. Chakra offers three
 * composition slots — `textStyle`, `layerStyle`, `animationStyle` — and none is
 * typed for transitions, while the theme slot itself accepts any style object.
 * Typing it here keeps the values fully checked (conditions and nested selectors
 * included) without a cast.
 */
type MotionStyle = { value: SystemStyleObject };

/**
 * Motion tokens — the timing layer of the design system.
 *
 * Laid out like the type layer: a primitive scale ({@link durations},
 * {@link easings}) plus a named composition on top of it ({@link animationStyles}),
 * both registered in the theme. Component code names the intent and the timing
 * comes with it, the same way `textStyle="h3"` carries a family, size, weight,
 * leading and tracking.
 *
 * ```tsx
 * <Switch.Thumb animationStyle="spring" transitionProperty="translate" />
 * ```
 *
 * ## Why the durations carry a `motion.` prefix
 *
 * Chakra already ships a duration scale, and two of the names we want are taken
 * with *different* values — `slow` is 300ms there and 500ms here, `slower` is
 * 400ms there and 700ms here. Its `dialog`, `drawer` and `progress` recipes read
 * those, so redefining them would retime components we do not own. The easings
 * need no prefix: Chakra's are `ease-in` / `ease-out` / `ease-in-out` /
 * `ease-in-smooth`, so ours collide with nothing.
 *
 * 150ms and 200ms are deliberately absent — Chakra's `fast` and `moderate`
 * already are those numbers, and two names for one value is worse than a
 * prefix.
 */

/**
 * The duration scale. Pick a preset from {@link animationStyles} rather than one
 * of these directly; these are the raw material the presets are built from.
 */
export const durations = {
  // Nested rather than flat `'motion.base'` keys: both spellings give the same
  // `motion.base` token path, but a literal dot in the key is escaped into the
  // variable name (`--chakra-durations-motion\.base`), which is unusable in
  // hand-written CSS. Nesting flattens to a clean `--chakra-durations-motion-base`.
  motion: {
    /** No transition — the "off" value a reduced-motion guard swaps in. */
    instant: { value: '0ms' },
    /**
     * The gap that turns one event into two beats — the checkbox's tick waits
     * this long after the box fills, the radio's dot after its ring. Short
     * enough to read as one gesture, long enough that the second half is not
     * lost in the first. It was written as a literal `60ms` in two presets
     * before it had a name; a third would have invented a fourth number.
     */
    beat: { value: '60ms' },
    /** Contact: a pointer going down. Shorter than `fast` so it reads as touch. */
    press: { value: '120ms' },
    /** The default for enters, leaves and reveals. */
    base: { value: '300ms' },
    /** Deliberate moves that carry the eye across the UI. */
    slow: { value: '500ms' },
    /** Count-ups that should feel earned. */
    slower: { value: '700ms' },
    /**
     * Celebration — the only band above `slower` that is not a loop.
     *
     * The rest of the scale answers "how long before the interface has
     * responded", and its ceiling is `slower` because past ~700ms a response
     * stops reading as an answer and starts reading as a wait. A celebration
     * inverts that: the point *is* to be watched, and a burst that is over
     * before the eye finds it has not celebrated anything.
     *
     * Two values for the same reason `loop` has three — the period is set by
     * how far the thing travels, and one number for both leaves the burst
     * sluggish or the fall frantic.
     */
    celebrate: {
      /** A pop that stays near where it started: a badge, a node, a chip. */
      burst: { value: '900ms' },
      /**
       * A piece crossing the whole container it was thrown into. Slower than
       * anything else in the scale on purpose: this is the one motion that is
       * modelling gravity rather than an interface responding, and a piece that
       * clears a dialog in under a second reads as flicked rather than dropped.
       */
      fall: { value: '1800ms' },
    },
    /**
     * Continuous motion. Three values rather than one, because a loop's period
     * is set by how far it travels: the spinner covers 360° in a 16px circle,
     * the shimmer crosses the full width of whatever it is laid on. One number
     * for both would leave the spinner leisurely or the sweep frantic.
     *
     * All three are well over the ~200ms of a finite transition. A loop is
     * ambient — it has to stay readable without asking to be watched, and
     * anything quick enough to be *noticed* in peripheral vision reads as
     * agitation.
     */
    loop: {
      /** One full rotation of a spinner. Preserves the 0.65s it was born with. */
      turn: { value: '650ms' },
      /** One pass of something crossing its whole container. */
      sweep: { value: '1800ms' },
    },
    stagger: {
      /**
       * The gap between one list item arriving and the next. Nested a level
       * deeper than the rest of the scale so the token path flattens to
       * `--chakra-durations-motion-stagger-step`, which `staggerProps` can name
       * in a hand-written `calc()`.
       *
       * 35ms is the width of the window where a list reads as *dealt* rather
       * than as either one block (below ~20ms) or a queue the reader is waiting
       * on (above ~50ms).
       */
      step: { value: '35ms' },
    },
  },
};

/**
 * How many steps of {@link durations}`.motion.stagger.step` a list may accrue
 * before the delay stops growing.
 *
 * The cap is the whole reason the stagger is usable. Without it the delay is
 * linear in the index, so a 40-row list finishes arriving 1.4s after the first
 * row — the last rows are not staggered, they are *late*, and any list long
 * enough to be worth staggering is long enough to feel broken. Six steps is
 * 210ms, which is under the ~250ms at which a delay stops reading as rhythm and
 * starts reading as lag; everything past the sixth item arrives together, which
 * nobody notices because by then the eye is at the top of the list.
 */
export const MOTION_STAGGER_MAX = 6;

/**
 * The easing curves.
 *
 * - `standard` — symmetric and unremarkable; utilitarian transitions
 * - `emphasized` — decisive ease-out, the house curve for arriving at a value.
 *   Covers ~96% of the distance in the first half of its duration
 * - `overshoot` — passes the target and settles back. Because it reverses
 *   direction it stays legible over a few pixels, which the other two do not
 */
export const easings = {
  standard: { value: 'cubic-bezier(0.4, 0, 0.2, 1)' },
  emphasized: { value: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  overshoot: { value: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
};

/**
 * Reduced motion, applied once per preset rather than per component.
 *
 * `prefers-reduced-motion` is an OS accessibility setting, not a taste — for
 * someone with a vestibular disorder on-screen movement causes nausea. Zeroing
 * the duration keeps the *result* (the switch still flips, the colour still
 * changes) and removes only the travel between states.
 *
 * It lives inside the presets because "anything that animates must honour this"
 * is a policy, not a per-component decision.
 */
const REDUCED = { _motionReduce: { transitionDuration: 'motion.instant' } };

/**
 * Enter and exit are not the same length, and that is a policy rather than a
 * per-component taste.
 *
 * An enter has to be *read* — something new arrived and the reader has to find
 * it — so it gets the full `motion.base` and the `emphasized` curve that covers
 * most of the distance early and settles. An exit has already been decided:
 * the reader dismissed the thing and is looking at what is behind it, so every
 * millisecond the leaving element still owns the screen is a millisecond of
 * waiting. Half the time, on the same ease-out — a symmetric curve would
 * start the exit slowly, which is the one place a dismissal must not lag.
 *
 * Only the *clock* is here, never `animation-name`. Each Chakra recipe already
 * names the right movement for its part — the menu slides from its trigger,
 * the popover scales from its origin, the collapsible interpolates the `--height`
 * Ark measures — and those names are the one thing a shared policy must not
 * overwrite. Declaring the timing and nothing else lets the same preset sit on
 * six unrelated parts: our longhands land in the `styles` layer and beat the
 * recipe's per property, while `animation-name`, which we never declare, falls
 * through untouched. A preset that also set the name would have flattened the
 * collapsible's height animation into a fade.
 *
 * Reduced motion keeps a plain fade rather than zeroing the duration, for the
 * reason the Modal already had one: a surface that appears with no transition
 * at all reads as a page swap. The movement is what has to go, not the fact
 * that something changed.
 */
export const PRESENCE_TIMING = {
  _open: {
    animationDuration: 'motion.base',
    animationTimingFunction: 'emphasized',
  },
  _closed: {
    animationDuration: 'fast',
    animationTimingFunction: 'emphasized',
  },
  _motionReduce: {
    _open: { animationName: 'fade-in' },
    _closed: { animationName: 'fade-out' },
  },
} as const;

/**
 * The same policy, on a shorter clock, for parts anchored to a trigger —
 * Menu, Select, Combobox, Popover, Tooltip.
 *
 * These open tens of times a day, under a pointer that is already on its way
 * to the first item, so the enter has much less to be read than a dialog does:
 * the reader asked for it and knows where it will appear. 300ms there is twice
 * Chakra's stock 150ms and feels like waiting; 200ms keeps a visible slide from
 * the trigger and finishes before the pointer arrives. The exit keeps the
 * half-the-enter ratio. Curves and the reduced-motion fade come from
 * {@link PRESENCE_TIMING}, so the two cannot drift apart.
 *
 * Modal, BottomSheet and Collapsible stay on the full `presence` clock — they
 * move more of the screen and are not anchored to anything.
 */
const ANCHORED_PRESENCE_TIMING = {
  ...PRESENCE_TIMING,
  _open: { ...PRESENCE_TIMING._open, animationDuration: 'moderate' },
  _closed: { ...PRESENCE_TIMING._closed, animationDuration: 'faster' },
} as const;

/**
 * Dash length for the `checkmark-draw` keyframe. Declared once so the pattern
 * the tick is hidden behind and the offset the keyframe animates away are the
 * same number. Chakra's polyline measures ~22.6 user units; 24 clears it.
 */
export const CHECKMARK_DASH = 24;

/**
 * The motion vocabulary — four intents, plus two escape hatches.
 *
 * Applied as `animationStyle="<name>"`, the same shape as `textStyle="h3"`, so
 * a consuming app can remap one in its own config without forking anything.
 *
 * Each transition preset leaves `transition-property` at `none` and expects the
 * call site to name what moves, because that part genuinely varies per element —
 * the Switch moves its thumb, the ProgressBar its width. `none` rather than an
 * omission is deliberate: CSS defaults `transition-property` to `all`, so a
 * preset with no property would quietly animate every property on the element
 * (this is how Button once animated a consumer's width and padding on hover).
 * Forgetting the prop now means *nothing* moves, which is visible, instead of
 * *everything* moving, which is not.
 *
 * ```tsx
 * <SegmentGroup.Indicator animationStyle="travel" transitionProperty="left, width" />
 * ```
 */
export const animationStyles = {
  press: {
    value: {
      // The one preset with a real default: a press is a scale, always.
      transitionProperty: 'scale',
      transitionDuration: 'motion.press',
      // Ease-out, not `standard`: `standard` starts slowly, so the first frames
      // of the press lag behind the finger.
      transitionTimingFunction: 'emphasized',
      ...REDUCED,
    },
  },

  feedback: {
    value: {
      transitionProperty: 'none',
      transitionDuration: 'fast',
      transitionTimingFunction: 'standard',
      ...REDUCED,
    },
  },

  travel: {
    value: {
      transitionProperty: 'none',
      transitionDuration: 'motion.base',
      transitionTimingFunction: 'emphasized',
      ...REDUCED,
    },
  },

  spring: {
    value: {
      transitionProperty: 'none',
      transitionDuration: 'motion.base',
      transitionTimingFunction: 'overshoot',
      ...REDUCED,
    },
  },

  /**
   * For an element that needs two clocks at once, which a single duration cannot
   * express — `Button` presses on `motion.press` while its colour and shadow run
   * on `fast`. Write the composed `transition` shorthand yourself and take the
   * reduced-motion guard from here.
   */
  composite: {
    value: { _motionReduce: { transition: 'none' } },
  },

  /**
   * The enter/exit clock, for any part that has an open and a closed state.
   *
   * Applied as `animationStyle="presence"` to a Chakra or Ark presence part —
   * menu content, popover, tooltip, select content, collapsible content — it
   * retimes what that part already does without touching *what* it does. See
   * {@link PRESENCE_TIMING} for why the ratio is what it is and why the preset
   * deliberately declares no `animation-name`.
   *
   * Not every surface with an open state is reachable this way. Chakra's toast
   * moves on a `transition` shorthand rather than a keyframe animation, so an
   * `animation-*` clock lands on it and does nothing at all — retiming that one
   * means rewriting the shorthand. `toastMotion` in `Toast.styles.ts` does
   * that, on this same policy (enter `motion.base`·`emphasized`, exit half,
   * a fade under reduced motion).
   */
  presence: {
    value: { ...PRESENCE_TIMING },
  },

  /**
   * `presence` for a part anchored to its trigger — menu, select, combobox,
   * popover and tooltip content. 200ms in, 100ms out; see
   * {@link ANCHORED_PRESENCE_TIMING}.
   */
  'presence-anchored': {
    value: { ...ANCHORED_PRESENCE_TIMING },
  },

  /**
   * List items arriving one after another instead of all at once.
   *
   * Applied through {@link staggerProps}, which supplies the per-item
   * `--stagger-index`; this preset supplies everything else, including the cap.
   *
   * **An animation, not a `transition-delay`.** A transition needs a previous
   * value to interpolate from, and a list item that has just mounted has none,
   * so the delay would have nothing to delay. Worse, `transition-delay` is
   * unconditional: it applies to *every* later property change on that element,
   * so a hover would wait its index out, and a filter keystroke that re-renders
   * the list would re-delay all of it. An `animation` runs once, when the
   * element mounts — which is precisely the enter, and only the enter.
   *
   * For a part that stays mounted while closed (Ark keeps menu and select
   * content in the DOM after the first open), mounting is not enough on its own,
   * so the closed branch parks `animation-name` at `none`. Reopening flips the
   * name back and a changed `animation-name` restarts the animation — the same
   * gate, expressed in the only vocabulary CSS has for "again".
   */
  stagger: {
    value: {
      '--stagger-max': String(MOTION_STAGGER_MAX),
      animationName: 'stagger-in',
      animationDuration: 'motion.base',
      animationTimingFunction: 'emphasized',
      // `both` so the item holds the keyframe's opening frame through its
      // delay. Without it every item is fully painted first and then jumps back
      // to invisible when its turn comes.
      animationFillMode: 'both',
      animationDelay:
        'calc(min(var(--stagger-index, 0), var(--stagger-max)) * var(--chakra-durations-motion-stagger-step))',
      // The ancestor's closed state, not the item's — a list item has no
      // open/closed state of its own.
      '[data-state="closed"] &': { animationName: 'none' },
      // Not `animationName: none` alone: dropping the delay is the point, and
      // the item still has to end up visible, which `both` + a live name would
      // otherwise decide. Killing the name does that in one.
      _motionReduce: { animationName: 'none', animationDelay: '0ms' },
    },
  },
} satisfies Record<string, MotionStyle>;

/** Every name `animationStyle` accepts from this theme. */
export type MotionStyleToken = keyof typeof animationStyles;

/** The plain mount entrance; `appear-in-blur` adds a filter to its `from`. */
const APPEAR_IN = {
  from: {
    opacity: '0',
    scale: 'var(--appear-scale, 1)',
    translate: '0 var(--appear-rise, 0px)',
  },
  to: { opacity: '1', scale: '1', translate: '0 0' },
};

/** The two halves of a swap; the `-blur` names add a filter to the far end. */
const SWAP_IN = {
  from: {
    opacity: '0',
    translate: 'var(--swap-dx, var(--swap-distance, 24px)) var(--swap-dy, 0px)',
  },
  to: { opacity: '1', translate: '0 0' },
};
const SWAP_OUT = {
  from: { opacity: '1', translate: '0 0' },
  to: {
    opacity: '0',
    translate:
      'calc(var(--swap-dx, var(--swap-distance, 24px)) * -1) calc(var(--swap-dy, 0px) * -1)',
  },
};

/**
 * The damped swing behind `shake-x` / `shake-x-alt`, declared once so the two
 * names cannot drift apart — they must stay byte-identical for the replay trick
 * to be invisible (see `pulse-pop-alt`).
 */
const SHAKE_X = {
  '0%, 100%': { translate: '0 0' },
  '14%': { translate: 'calc(var(--shake-distance, 6px) * -1) 0' },
  '28%': { translate: 'calc(var(--shake-distance, 6px) * 0.85) 0' },
  '42%': { translate: 'calc(var(--shake-distance, 6px) * -0.6) 0' },
  '57%': { translate: 'calc(var(--shake-distance, 6px) * 0.4) 0' },
  '71%': { translate: 'calc(var(--shake-distance, 6px) * -0.2) 0' },
  '85%': { translate: 'calc(var(--shake-distance, 6px) * 0.07) 0' },
};

/**
 * Keyframes owned by the motion layer.
 *
 * Chakra's checkmark is already stroke-based (`fill: none`,
 * `stroke: currentColor`, `polyline points="20 6 9 17 4 12"`), so a dash offset
 * draws it without swapping in a custom icon.
 */
export const keyframes = {
  // Enter from slightly below and smaller; leave by shrinking in place. The
  // exit deliberately drops the translate — travelling away draws the eye to
  // something that is leaving.
  'modal-in': {
    from: { opacity: '0', scale: '0.94', translate: '0 10px' },
    to: { opacity: '1', scale: '1', translate: '0 0' },
  },
  // Moves nothing. For a part whose entrance JavaScript drives: presence still
  // waits for a CSS animation to end before it reports the entrance done.
  'presence-clock': {
    from: { '--presence-clock': '0' },
    to: { '--presence-clock': '1' },
  },
  'modal-out': {
    from: { opacity: '1', scale: '1' },
    to: { opacity: '0', scale: '0.97' },
  },
  // The dot only mounts on check. It starts small and transparent rather than
  // at `scale: 0` — nothing real appears from nothing, and a dot growing from a
  // point reads as a glitch. `0.4` is where Chakra's radiomark recipe rests it;
  // ending anywhere else would make the dot jump when the animation hands back.
  'dot-pop': {
    from: { scale: '0.25', opacity: '0' },
    to: { scale: '0.4', opacity: '1' },
  },
  'checkmark-draw': {
    // Negative, not positive. Chakra's polyline runs `20 6 → 9 17 → 4 12`, so
    // its *start* is the long stroke's top-right tip. A positive offset reveals
    // from the path start, which draws the tick backwards — right tip down to
    // the left one. A negative offset reveals from the path *end* instead, so
    // the stroke grows out of the short left tip and up to the right, the way a
    // tick is written.
    from: { strokeDashoffset: String(-CHECKMARK_DASH) },
    to: { strokeDashoffset: '0' },
  },

  // `spin` and `pulse` are deliberately absent: Chakra already defines both
  // (0deg→360deg, and 50% { opacity: 0.5 }), and its own Spinner and Skeleton
  // read them by name. Re-declaring a keyframe under a name we did not author
  // replaces it everywhere, so two identical definitions today become a silent
  // retime of someone else's component the day one of them is edited. The
  // `spin` and `pulse` *presets* above name Chakra's keyframes and own only the
  // timing, which is the part we actually have an opinion about.

  // A highlight crossing a gradient the call site owns. Moves the background
  // position rather than a pseudo-element, so it composites on the GPU and
  // needs no extra node inside every skeleton block. Right-to-left over a
  // 400%-wide gradient — the direction a sweep is read in, and wide enough that
  // the bright band is off-screen at both ends instead of parked at the edge.

  // A bar of unknown length crossing its track. Starts fully off the left edge
  // and ends fully off the right, so neither end of the cycle shows the bar
  // sitting still at a boundary — the frame that makes an indeterminate bar
  // look stalled rather than working.
  indeterminate: {
    from: { translate: '-100% 0' },
    to: { translate: '250% 0' },
  },
  // Deliberately small: 6px, not the 10px the modal rises. A staggered list
  // plays this once per item, so travel that reads as purposeful on one dialog
  // reads as the whole list swimming when it happens eight times in sequence.
  'stagger-in': {
    from: { opacity: '0', translate: '0 6px' },
    to: { opacity: '1', translate: '0 0' },
  },

  // ── entrances and gestures ──────────────────────────────────────────────
  // Four more that need a midpoint or a mount, which is what puts them in
  // keyframes rather than in a transition preset.

  // A mount entrance: fade, plus an optional scale (a *stamp* landing on
  // something) or vertical travel (content *arriving*). Both are custom
  // properties defaulting to the identity, so one keyframe covers a plain fade,
  // a stamp, an arrival, or all three at once.
  //
  // `scale` and `translate` rather than a `transform` shorthand: the individual
  // properties compose, so a call site that is already transforming the element
  // keeps its transform.
  //
  // A blurred entrance is its own name, `appear-in-blur`, rather than a
  // `filter` on this one: a keyframe that names `filter` animates it even when
  // the blur is "off", which would strip a caller's own filter (`grayscale`,
  // say) for the length of every plain entrance.
  'appear-in': APPEAR_IN,
  // `appear-in` that also sharpens as it lands — `--appear-blur` is a whole
  // `filter` value (`blur(3px)`), read only here. `SuccessMark` and
  // `ContentSwap` use it.
  'appear-in-blur': {
    from: { ...APPEAR_IN.from, filter: 'var(--appear-blur, none)' },
    to: APPEAR_IN.to,
  },

  // A badge arriving on the corner of its host (`CornerBadge`). Only the start
  // and the opacity are named; the end is the element's own `scale` and
  // `translate`. Opaque by 40%, so the overshoot is seen and not faded through.
  'badge-pop': {
    from: {
      opacity: '0',
      scale: '0.3',
      translate: 'var(--badge-pop-x, -50%) 50%',
    },
    '40%': { opacity: '1' },
  },

  // Being picked up. Only a `from`: the element's own `scale` (the drag
  // preview's 1.02) is the end state, so the keyframe cannot drift from the
  // recipe that sets it, and an element that sets no scale does not move.
  'drag-lift': {
    from: { scale: '1' },
  },

  // A decaying horizontal swing that settles back to centre — refusal, not
  // emphasis. Decaying rather than symmetric because a constant-amplitude
  // wobble reads as broken, and settling *back* rather than overshooting
  // because an overshoot at the end reads as bounce, which is celebratory.
  //
  // Six swings, each smaller than the last (1, .85, .6, .4, .2, .07 of the
  // distance). The earlier four went 1, 1, .6, .6 — two pairs at equal
  // amplitude, so the first half still read as a wobble and the motion stopped
  // on a swing instead of coming to rest. A swing that shrinks every time is
  // what a damped thing does, and the last one is under half a pixel at the
  // default 6px, so the element arrives at centre rather than being snapped to
  // it.
  'shake-x': SHAKE_X,
  /** Identical to `shake-x` — see `pulse-pop-alt` for why there are two. */
  'shake-x-alt': SHAKE_X,

  // Opening a block out of nothing, through the grid track rather than through
  // `height`. `height: auto` is not interpolable, which is why the framer-motion
  // version has to measure; `grid-template-rows: 0fr → 1fr` interpolates and
  // gets `auto` for free. Same trick the Accordion and ExpandableText already
  // use, so this is the library's existing answer rather than a new one.
  //
  // Still a layout property, and that is inherent to opening to content-height:
  // keep it on small blocks.
  'reveal-open': {
    from: { gridTemplateRows: '0fr', opacity: '0' },
    to: { gridTemplateRows: '1fr', opacity: '1' },
  },

  // The two halves of a directional swap. The outgoing content leaves *against*
  // the travel direction so the pair reads as one movement rather than as two
  // things passing each other.
  //
  // The travel is two custom properties so one pair of keyframes serves both
  // axes: `SwapTransition` sets `--swap-dx` for a horizontal swap and
  // `--swap-dy` for a vertical one. `--swap-distance` stays as the fallback
  // for the horizontal case, which is what these keyframes read before they
  // had an axis.
  //
  // The blurred pair is separate (`swap-in-blur` / `swap-out-blur`) for the
  // same reason as `appear-in-blur`: these two never touch `filter`, so a
  // swap without `blur` leaves the element's own filter alone and adds no
  // layer. In the blurred pair the blur is a whole `filter` value, and only
  // the far end of each half names it; the near end is the element's own
  // value, so nothing is left on the element once the swap has landed.
  'swap-in': SWAP_IN,
  'swap-out': SWAP_OUT,
  'swap-in-blur': {
    from: { ...SWAP_IN.from, filter: 'var(--swap-blur, none)' },
    to: SWAP_IN.to,
  },
  'swap-out-blur': {
    from: SWAP_OUT.from,
    to: { ...SWAP_OUT.to, filter: 'var(--swap-blur, none)' },
  },

  // ── text and state ──────────────────────────────────────────────────────
  // Five keyframes for the motion pack (BZ-6816). Each names one movement and
  // owns no clock; the compositions that time them live next to the components
  // that use them.

  // One digit of a `CountUp mode="digits"` dropping into place from below.
  // Only the digits that changed replay it, so the travel is a fraction of
  // the glyph's own height (60%, resolved against the digit's box) rather than
  // a pixel distance that would look different at every font size. The 2px
  // blur hides the frames where the incoming glyph overlaps where the old one
  // was; it is gone by the end, so nothing lingers on the number.
  'digit-in': {
    from: { opacity: '0', translate: '0 60%', filter: 'blur(2px)' },
    to: { opacity: '1', translate: '0 0', filter: 'none' },
  },

  // A highlight crossing text that is clipped to its own background. Moves the
  // background position, so it never re-lays out the text; the call site owns
  // the gradient and its width (250% in `ShimmerText`), which is what keeps
  // the bright band off the glyphs at both ends of the cycle.
  'shimmer-sweep': {
    from: { backgroundPosition: '100% 0' },
    to: { backgroundPosition: '-50% 0' },
  },

  // One turn of a conic gradient's start angle. Only moves if `--activity-angle`
  // is a registered `<angle>`; an unregistered custom property interpolates
  // discretely, so without registration this is a static gradient, never a
  // jump. `ActivityBorder` registers it and falls back to a flat colour where
  // registration is not available.
  'activity-turn': {
    from: { '--activity-angle': '0deg' },
    to: { '--activity-angle': '360deg' },
  },

  // ── celebration ─────────────────────────────────────────────────────────
  // Three keyframes that exist because CSS cannot express a there-and-back, an
  // arc, or a tumble as a transition: all three need a midpoint. They are
  // global because `@keyframes` always is — the *compositions* that read them
  // live next to `Pulse`, `FlyTo` and `Confetti`.

  // Overshoot and settle. `scale` rather than `transform: scale()` so a call
  // site that is already translating the element keeps its translate.
  'pulse-pop': {
    '0%': { scale: '1' },
    '50%': { scale: 'var(--pulse-peak, 1.12)' },
    '100%': { scale: '1' },
  },
  /**
   * Byte-identical to `pulse-pop`, and that is the whole point.
   *
   * A CSS animation restarts when its *name* changes. `Pulse` alternates
   * between the two on each replay, which restarts the pop without remounting
   * anything — the earlier approach, a changed React `key`, threw away the
   * subtree and with it the user's focus and any uncontrolled state inside.
   * Two names is the price of not doing that.
   */
  'pulse-pop-alt': {
    '0%': { scale: '1' },
    '50%': { scale: 'var(--pulse-peak, 1.12)' },
    '100%': { scale: '1' },
  },

  // A ghost travelling between two rects the caller measured. The midpoint
  // lifts above the straight line, which is what separates "this was sent
  // there" from "this slid there" — a straight interpolation between two points
  // on a page reads as a layout change rather than as an object in flight.
  //
  // Every value is a custom property because the distance is only known at
  // runtime, and because a keyframe cannot take arguments.
  'fly-arc': {
    '0%': { translate: '0 0', scale: '1', opacity: '1' },
    '50%': {
      translate:
        'calc(var(--fly-dx) * 0.5) calc(var(--fly-dy) * 0.5 - var(--fly-lift))',
      scale: '0.92',
      opacity: '1',
    },
    '100%': {
      translate: 'var(--fly-dx) var(--fly-dy)',
      scale: '0.4',
      opacity: '0',
    },
  },

  // One piece falling past the bottom of its container while tumbling. The
  // drift, the spin and the rate are custom properties so fifty pieces share
  // one keyframe and one class; only the numbers differ per piece.
  //
  // The fall is measured in `cqh` — container query height — and that detail is
  // load-bearing. A percentage inside `translate` resolves against the
  // *element's own* box, so `110%` on a 10px piece is eleven pixels: the first
  // version of this keyframe used one and the confetti trembled in place
  // instead of falling. `top: 110%` would resolve correctly, since `top`
  // percentages are relative to the containing block, but animating `top` is a
  // layout property and this runs on fifty elements at once. `cqh` gives the
  // containing block's height to a compositor-only property.
  //
  // Fades out at 65% rather than at the end. A piece that is still opaque when
  // it reaches the bottom edge reads as landing — as litter the container is
  // now holding — and fifty of those read as a mess to be cleaned up. Gone
  // before the floor is what makes it dissolve instead.
  //
  // A full 720°: two turns, not a fraction of one. A piece that rotates less
  // than once has not tumbled, it has tilted.
  'confetti-fall': {
    // `-150%` of the piece's own height, not a pixel literal: pieces vary in
    // size, and a fixed offset that clears a 9px piece leaves a 13px one
    // peeking over the rim before it moves. Percentages in `translate` resolve
    // against the element, which is exactly what is wanted on this axis and
    // exactly what was wrong on the other one (see `110cqh` below).
    '0%': { translate: '0 -150%', rotate: '0deg', opacity: '1' },
    '65%': { opacity: '0' },
    '100%': {
      translate: 'var(--confetti-drift) 110cqh',
      rotate: 'var(--confetti-spin)',
      opacity: '0',
    },
  },
};

/**
 * The duration scale in milliseconds, for animation tech that cannot read a CSS
 * variable — framer-motion, `Element.animate`, `setTimeout`-driven sequences.
 *
 * Includes `fast` (150) and `moderate` (200), which have no `motion.*` token
 * because Chakra already provides them: a JS consumer still needs the numbers.
 */
export const MOTION_DURATION_MS = {
  instant: 0,
  beat: 60,
  press: 120,
  fast: 150,
  moderate: 200,
  base: 300,
  slow: 500,
  slower: 700,
  celebrateBurst: 900,
  celebrateFall: 1800,
  loopTurn: 650,
  loopSweep: 1800,
  staggerStep: 35,
} as const;

export type MotionDurationToken = keyof typeof MOTION_DURATION_MS;

/** The same scale in seconds — framer-motion's `transition.duration` unit. */
export const MOTION_DURATION_S = {
  instant: 0,
  beat: 0.06,
  press: 0.12,
  fast: 0.15,
  moderate: 0.2,
  base: 0.3,
  slow: 0.5,
  slower: 0.7,
  celebrateBurst: 0.9,
  celebrateFall: 1.8,
  loopTurn: 0.65,
  loopSweep: 1.8,
  staggerStep: 0.035,
} as const;

/**
 * The curves as `[x1, y1, x2, y2]` tuples — the shape framer-motion's `ease`
 * prop accepts directly.
 */
export const MOTION_EASE = {
  standard: [0.4, 0, 0.2, 1],
  emphasized: [0.22, 1, 0.36, 1],
  overshoot: [0.34, 1.56, 0.64, 1],
} as const;

export type MotionEaseToken = keyof typeof MOTION_EASE;

/**
 * The same curves as CSS strings, for the rare case where the `easings` token
 * cannot be reached (a keyframes string assembled outside a Chakra style
 * context). Prefer `var(--chakra-easings-emphasized)` where a variable resolves.
 */
export const MOTION_EASE_CSS: Record<MotionEaseToken, string> = {
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  emphasized: 'cubic-bezier(0.22, 1, 0.36, 1)',
  overshoot: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

/**
 * Springs, for motion that takes over from a finger.
 *
 * A duration and a curve cannot carry speed: whatever the finger was doing, the
 * element restarts on the curve's own first frame. A spring starts from the
 * speed it is given, so a released sheet leaves the finger at the finger's pace.
 * Everything nobody drags (hover, menus, modals) stays on the presets above.
 *
 * Written as framer-motion's physical options, which every version of it reads
 * the same way, so a token spreads straight into a transition. `springTo` in
 * `@/utils/spring` is the same spring without framer-motion.
 *
 * ```ts
 * animate(y, 0, { ...MOTION_SPRING.settle, velocity });
 * ```
 *
 * Damping is always `2 * sqrt(stiffness * mass)`: as quick as it can be without
 * bouncing.
 *
 * - `settle` — something released coming to rest. Looks done in about 260ms.
 */
export const MOTION_SPRING = {
  settle: { type: 'spring', stiffness: 400, damping: 40, mass: 1 },
} as const;

export type MotionSpringToken = keyof typeof MOTION_SPRING;

/**
 * How readily content follows a finger dragged past its edge: a little over
 * half the pull at first, less the further it goes. Read it through
 * `rubberBand` in `@/utils/rubberBand`.
 */
export const MOTION_RUBBER_BAND = 0.55;
