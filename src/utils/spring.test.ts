import { describe, expect, it } from 'vitest';

import { springTo } from './spring';

describe('springTo', () => {
  it('starts where and as fast as it is told, and ends on the target', () => {
    const { at, velocityAt, frames } = springTo({
      from: 200,
      to: 0,
      velocity: 800,
    });
    expect(at(0)).toBe(200);
    expect(velocityAt(0)).toBeCloseTo(800);
    expect(frames[0]).toBe(200);
    expect(frames[frames.length - 1]).toBe(0);
  });

  it('starts still when nothing threw it', () => {
    const { frames } = springTo({ from: 140, to: 0 });
    // A curve would already be 40px along by the second frame.
    expect(140 - (frames[1] ?? 0)).toBeLessThan(10);
  });

  it('never bounces from rest', () => {
    const { frames } = springTo({ from: 300, to: 0 });
    frames.forEach((y, i) => {
      if (i > 0) expect(y).toBeLessThanOrEqual(frames[i - 1] ?? 0);
    });
  });

  it('stays on its side of the target with overshoot: false', () => {
    const thrown = { from: 40, to: 0, velocity: -4000 };
    expect(Math.min(...springTo(thrown).frames)).toBeLessThan(-1);
    expect(
      Math.min(...springTo({ ...thrown, overshoot: false }).frames)
    ).toBeGreaterThanOrEqual(0);
  });

  it('is over at once when it is already there', () => {
    expect(springTo({ from: 0, to: 0 }).duration).toBeLessThan(20);
  });
});
