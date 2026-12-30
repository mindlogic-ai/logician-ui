import { MOTION_SPRING } from '@/theme/motion';

/** Close enough to the target to stop, in px. */
const REST_PX = 1;
/** Gives up looking for rest after this long, in ms. */
const MAX_MS = 2000;
const FRAME_MS = 1000 / 60;

/** framer-motion's physical spring options, critically damped. */
export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SpringMotion {
  /** Time until it stays within 1px of the target, in ms. */
  duration: number;
  /** Position `ms` after the start. */
  at: (ms: number) => number;
  /** Speed `ms` after the start, in px per second. */
  velocityAt: (ms: number) => number;
  /** One position per frame, start and target included, for `Element.animate`. */
  frames: number[];
}

/**
 * The path of a spring from `from` to `to`, starting at `velocity` px per
 * second: what framer-motion does with the same token, solved here because the
 * library does not depend on framer-motion. `MOTION_SPRING.settle` by default.
 *
 * Bounce-free springs only, which is every token there is: critically damped,
 * so one closed form covers it. Thrown at the target faster than it can brake
 * it still passes it once; `overshoot: false` limits the speed so it cannot.
 */
export const springTo = ({
  from,
  to,
  velocity = 0,
  spring = MOTION_SPRING.settle,
  overshoot = true,
}: {
  from: number;
  to: number;
  velocity?: number;
  spring?: SpringConfig;
  overshoot?: boolean;
}): SpringMotion => {
  const omega = Math.sqrt(spring.stiffness / spring.mass);
  const offset = from - to;
  const raw = velocity + omega * offset;
  // It crosses the target exactly when these two have opposite signs.
  const drift = !overshoot && raw * offset <= 0 ? 0 : raw;
  const at = (ms: number) => {
    const t = ms / 1000;
    return to + (offset + drift * t) * Math.exp(-omega * t);
  };
  const velocityAt = (ms: number) => {
    const t = ms / 1000;
    return (drift - omega * (offset + drift * t)) * Math.exp(-omega * t);
  };

  // The last frame still out of place, so a spring that crosses the target on
  // its way past is not taken for one that has stopped.
  let last = 0;
  for (let i = 0; i * FRAME_MS < MAX_MS; i += 1) {
    if (Math.abs(at(i * FRAME_MS) - to) > REST_PX) last = i;
  }
  const count = last + 1;
  const frames = Array.from({ length: count + 1 }, (_, i) =>
    i === count ? to : at(i * FRAME_MS)
  );
  return { duration: count * FRAME_MS, at, velocityAt, frames };
};
