import { describe, expect, it } from 'vitest';

import { changedDigits } from './CountUp.digits';

describe('changedDigits', () => {
  it('marks only the digits that differ, lined up from the right', () => {
    expect(changedDigits('12,480', '32,480')).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(changedDigits('12,480', '12,495')).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it('treats a digit that appears on the left as new, and keeps the units under the units', () => {
    // 9,990 → 10,020: the leading 1 is new; the comma and the trailing 0 are
    // in the same place from the right, so they stay still.
    expect(changedDigits('9,990', '10,020')).toEqual([
      true, // 1 (nothing was there)
      true, // 0 (was 9)
      false, // ,
      true, // 0 (was 9)
      true, // 2 (was 9)
      false, // 0
    ]);
    // 999 → 1,000: the new group's comma is new too.
    expect(changedDigits('999', '1,000')).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it('handles a number that loses digits', () => {
    expect(changedDigits('1,000', '999')).toEqual([true, true, true]);
  });

  it('marks nothing on the first value — mounting is not a change', () => {
    expect(changedDigits(null, '1,250')).toEqual([
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it('marks nothing when the text is the same', () => {
    expect(changedDigits('1,250', '1,250')).toEqual([
      false,
      false,
      false,
      false,
      false,
    ]);
  });
});
