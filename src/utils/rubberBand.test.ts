import { describe, expect, it } from 'vitest';

import { rubberBand, undoRubberBand } from './rubberBand';

describe('rubberBand', () => {
  it('gives about half the pull at first and less the further it goes', () => {
    expect(rubberBand(10, 844)).toBeCloseTo(5.5, 0);
    expect(rubberBand(42, 844)).toBeCloseTo(22.5, 1);
    expect(rubberBand(400, 844)).toBeCloseTo(174.5, 1);
  });

  it('keeps the direction of the pull', () => {
    expect(rubberBand(-42, 844)).toBe(-rubberBand(42, 844));
    expect(rubberBand(0, 844)).toBe(0);
  });

  it('never moves a whole viewport', () => {
    expect(rubberBand(1e6, 844)).toBeLessThan(844);
  });

  it('is undone by undoRubberBand', () => {
    [-300, -1, 0, 5, 120, 600].forEach((pull) => {
      expect(undoRubberBand(rubberBand(pull, 390), 390)).toBeCloseTo(pull);
    });
  });

  it('stays finite without a viewport or past its limit', () => {
    expect(rubberBand(50, 0)).toBe(0);
    expect(undoRubberBand(50, 0)).toBe(0);
    expect(Number.isFinite(undoRubberBand(844, 844))).toBe(true);
  });
});
