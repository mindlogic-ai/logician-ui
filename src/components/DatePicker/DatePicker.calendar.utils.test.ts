import { startOfDay } from 'date-fns';
import { afterEach, describe, expect, it } from 'vitest';

import { getMonthWeeks } from './DatePicker.calendar.utils';

describe('getMonthWeeks', () => {
  const tz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = tz;
  });

  it('keeps every day at its start of day where a zone skips midnight', () => {
    // Chile starts DST at 00:00 on the first Sunday of September (6 Sep 2026).
    process.env.TZ = 'America/Santiago';
    const weeks = getMonthWeeks(new Date(2026, 8, 1), { weekStartsOn: 0 });
    const days = weeks.flat();
    for (const day of days) {
      expect(day.date.getTime()).toBe(startOfDay(day.date).getTime());
    }
    expect(days.find((d) => d.key === '2026-09-07')?.date.getHours()).toBe(0);
  });
});
