import type { BoxProps, SystemStyleObject } from '@chakra-ui/react';

import type { ToastStatus } from './Toast.types';

/**
 * Toast variant styles on the BAZE token set.
 *
 * Each status is bg `{s}.bg` + text `{s}.fg` + a 1px `{s}.border` outline —
 * `info` reads its own `info.*` family instead of borrowing `primary.*`.
 * `neutral` carries no status (it is the default when none is given) and sits
 * on the muted ground: `bg.muted` + `fg.default` + a `border.strong` outline.
 * Not `bg.surface` — that was white on a white canvas in light mode, set apart
 * only by a 1px border and the shadow, so a "링크를 복사했어요" confirmation was
 * easy to miss. Not the inverted tooltip pair either — ink (#252525) is
 * `primary.main`, the user's own chat bubble, so a plain "복사 완료" read as
 * the heaviest thing on the page, louder than an error toast. `bg.muted` is
 * already a registered separation from `bg.canvas` (see `contrast.test.ts`)
 * and flips per mode with the rest of the neutral ramp. Its separation from
 * a white canvas (1.13:1) is the weakest of the five grounds, so the outline is
 * `border.strong`, not `border.default`, to give it the same edge as a status
 * toast. High contrast keeps `border.default`: there it is the darker of the
 * two (#908A83 vs #BEB9B1 in light).
 */
export const toastStyles: Record<ToastStatus, BoxProps> = {
  info: {
    bg: 'info.bg',
    color: 'info.fg',
    borderColor: 'info.border',
  },
  warning: {
    bg: 'warning.bg',
    color: 'warning.fg',
    borderColor: 'warning.border',
  },
  success: {
    bg: 'success.bg',
    color: 'success.fg',
    borderColor: 'success.border',
  },
  error: {
    bg: 'danger.bg',
    color: 'danger.fg',
    borderColor: 'danger.border',
  },
  neutral: {
    bg: 'bg.muted',
    color: 'fg.default',
    borderColor: 'border.strong',
    _moreContrast: { borderColor: 'border.default' },
  },
};

/**
 * CloseButton styles for each toast status.
 * Ensures visual consistency with the toast's color scheme.
 * Uses BoxProps for flexibility with Toast.CloseTrigger
 */
export const closeButtonStyles: Record<ToastStatus, BoxProps> = {
  info: {
    color: 'info.fg',
    _hover: {
      bg: 'info.border',
    },
  },
  warning: {
    color: 'warning.fg',
    _hover: {
      bg: 'warning.border',
    },
  },
  success: {
    color: 'success.fg',
    _hover: {
      bg: 'success.border',
    },
  },
  error: {
    color: 'danger.fg',
    _hover: {
      bg: 'danger.border',
    },
  },
  neutral: {
    color: 'fg.muted',
    _hover: {
      bg: 'layer.1.active',
    },
  },
};

/**
 * Action styles for each toast status.
 *
 * A toast's action is a text action in the toast's own text color — the same
 * palette as `toastStyles[status].color` — with the hover tint of the close ×.
 * No border and no fill: a neutral or outlined button inside a tinted toast
 * reads as a separate card dropped on top of it.
 *
 * `ml: -2` cancels the horizontal padding so the label lines up with the
 * description text above it.
 */
const actionBase: BoxProps = {
  fontWeight: 'bold',
  px: 2,
  py: 1,
  ml: -2,
  height: 'auto',
  alignSelf: 'flex-start',
  borderRadius: 'sm',
  borderWidth: 0,
  bg: 'transparent',
  cursor: 'pointer',
};

export const actionStyles: Record<ToastStatus, BoxProps> = {
  info: {
    ...actionBase,
    color: 'info.fg',
    _hover: { bg: 'info.border' },
    _focusVisible: { outline: '2px solid', outlineColor: 'info.fg' },
  },
  warning: {
    ...actionBase,
    color: 'warning.fg',
    _hover: { bg: 'warning.border' },
    _focusVisible: { outline: '2px solid', outlineColor: 'warning.fg' },
  },
  success: {
    ...actionBase,
    color: 'success.fg',
    _hover: { bg: 'success.border' },
    _focusVisible: { outline: '2px solid', outlineColor: 'success.fg' },
  },
  error: {
    ...actionBase,
    color: 'danger.fg',
    _hover: { bg: 'danger.border' },
    _focusVisible: { outline: '2px solid', outlineColor: 'danger.fg' },
  },
  neutral: {
    ...actionBase,
    color: 'fg.default',
    _hover: { bg: 'layer.1.active' },
    _focusVisible: { outline: '2px solid', outlineColor: 'fg.default' },
  },
};

/** Default duration (ms) of a toast without an action, when none is given */
export const TOAST_DEFAULT_DURATION = 5000;

/**
 * Default duration (ms) of a toast that carries an action, when none is given.
 * The reader needs time to read the message *and* decide to act.
 */
export const TOAST_ACTION_DURATION = 8000;

const BASE = 'var(--chakra-durations-motion-base)';
const FAST = 'var(--chakra-durations-fast)';
const EMPHASIZED = 'var(--chakra-easings-emphasized)';
const STANDARD = 'var(--chakra-easings-standard)';

const transition = (
  properties: readonly string[],
  duration: string,
  curve: string
) => properties.map((p) => `${p} ${duration} ${curve}`).join(', ');

/**
 * The toast's enter and exit, on the house presence policy.
 *
 * Chakra's toast does not animate with keyframes: Zag sets `--x`, `--y`,
 * `--scale` and `--opacity` on the root and the recipe *transitions* to them,
 * 400ms both ways on its own curve. So the `presence` preset — an
 * `animation-*` clock — lands on it and does nothing, and retiming it means
 * rewriting the `transition` shorthand (see the note on `presence` in
 * `theme/motion.ts`).
 *
 * - **Enter**: `motion.base` on `emphasized`, the same clock as every other
 *   surface arriving. Height rides along, so the stack below makes room on the
 *   same beat. The shadow changes on `fast` — it is colour, not travel.
 * - **Exit**: `fast` on `standard`, half the enter. A dismissed toast has
 *   already been read; every frame it still owns the screen is waiting.
 *   Height is left out exactly as the recipe leaves it out on close, so the
 *   stack closes the gap on Zag's own schedule.
 * - **Reduced motion**: a fade both ways. Translate and scale still change —
 *   the toast still ends up where it belongs — but they jump, and only the
 *   opacity is interpolated. A toast that popped in with no transition at all
 *   would read as a layout glitch. On the way out the jump waits until the
 *   fade has finished (a zero-length transition delayed by `fast`): jumping
 *   first would put the toast off-screen at full opacity and the fade would
 *   play where nobody can see it.
 *
 * A style object rather than a preset: it has one caller, and its two clocks
 * on one element are exactly the `composite` case — but `composite` would
 * zero the transition under reduced motion, and the fade is the point.
 */
export const toastMotion: SystemStyleObject = {
  transition: [
    transition(['translate', 'scale', 'opacity', 'height'], BASE, EMPHASIZED),
    transition(['box-shadow'], FAST, STANDARD),
  ].join(', '),
  _closed: {
    transition: transition(['translate', 'scale', 'opacity'], FAST, STANDARD),
  },
  _motionReduce: {
    transition: transition(['opacity'], BASE, EMPHASIZED),
    _closed: {
      transition: [
        transition(['opacity'], FAST, STANDARD),
        // Jump only after the fade — see above.
        transition(['translate', 'scale'], `0s ${FAST}`, 'linear'),
      ].join(', '),
    },
  },
};
