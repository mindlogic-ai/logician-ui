import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

import defaultTranslations from '../../translations/Defaults.translations.json';
import type { SupportedLanguage } from '../MonthPicker/constants';

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateBounds {
  minDate?: Date;
  maxDate?: Date;
  /** `startOfDay(date).getTime()` of each date that can't be picked. */
  disabledDates?: Set<number>;
}

export interface CalendarDay {
  date: Date;
  /** `yyyy-MM-dd`: what the focus effect looks the cell up by. */
  key: string;
  /** False for the leading/trailing days of the neighbouring months. */
  inMonth: boolean;
  disabled: boolean;
  selected: boolean;
  today: boolean;
}

export const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');

/**
 * Outside `minDate`–`maxDate` (compared by day, so a `minDate` of "now" still
 * allows today) or listed in `disabledDates`.
 */
export const isDayDisabled = (
  date: Date,
  { minDate, maxDate, disabledDates }: DateBounds
) => {
  const day = startOfDay(date);
  if (minDate && isBefore(day, startOfDay(minDate))) return true;
  if (maxDate && isAfter(day, startOfDay(maxDate))) return true;
  return !!disabledDates?.has(day.getTime());
};

/** Pull `date` into the `minDate`–`maxDate` window, by day. */
export const clampToBounds = (date: Date, { minDate, maxDate }: DateBounds) => {
  const day = startOfDay(date);
  if (minDate && isBefore(day, startOfDay(minDate))) return startOfDay(minDate);
  if (maxDate && isAfter(day, startOfDay(maxDate))) return startOfDay(maxDate);
  return day;
};

/**
 * The day the calendar opens on, and so the month it shows. Derived from the
 * props every time it opens — never an offset carried over from last time:
 * the picked date; else `minDate` when it is still ahead of today; else today
 * (pulled back to `maxDate` when that has already passed).
 */
export const getInitialFocusDate = (
  selected: Date | undefined,
  bounds: DateBounds,
  today: Date = new Date()
) => {
  if (selected && !isNaN(selected.getTime())) return startOfDay(selected);
  return clampToBounds(today, bounds);
};

/** Weeks of `month`, padded with the neighbouring months' days. */
export const getMonthWeeks = (
  month: Date,
  {
    selected,
    weekStartsOn,
    today = new Date(),
    ...bounds
  }: DateBounds & {
    selected?: Date;
    weekStartsOn: WeekStart;
    today?: Date;
  }
): CalendarDay[][] => {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn });
  const last = endOfWeek(endOfMonth(month), { weekStartsOn });
  const weeks: CalendarDay[][] = [];
  // Each day is re-normalized: where a zone skips midnight (DST starting at
  // 00:00, e.g. America/Santiago) that day starts at 01:00, and `addDays`
  // would carry the 01:00 into every later cell, so their times would no
  // longer match the `startOfDay` the focus and the bounds compare against.
  for (
    let day = startOfDay(first);
    !isAfter(day, last);
    day = startOfDay(addDays(day, 1))
  ) {
    if (weeks.length === 0 || weeks[weeks.length - 1].length === 7) {
      weeks.push([]);
    }
    const inMonth = isSameMonth(day, month);
    weeks[weeks.length - 1].push({
      date: day,
      key: dayKey(day),
      inMonth,
      disabled: isDayDisabled(day, bounds),
      selected: !!selected && isSameDay(day, selected),
      today: inMonth && isSameDay(day, today),
    });
  }
  return weeks;
};

/**
 * Where a key moves the focused day in the grid (WAI-ARIA APG date picker
 * dialog). `null` for keys the grid does not handle. The result is clamped to
 * `minDate`–`maxDate`, so the arrows stop at the first and last pickable day
 * instead of wandering into months that are all disabled; days disabled by
 * `disabledDates` stay reachable (announced as unavailable) so the arrows
 * never jump over a row.
 */
export const getKeyTarget = (
  key: string,
  focused: Date,
  {
    weekStartsOn,
    shiftKey = false,
    ...bounds
  }: DateBounds & { weekStartsOn: WeekStart; shiftKey?: boolean }
): Date | null => {
  let next: Date;
  switch (key) {
    case 'ArrowLeft':
      next = addDays(focused, -1);
      break;
    case 'ArrowRight':
      next = addDays(focused, 1);
      break;
    case 'ArrowUp':
      next = addDays(focused, -7);
      break;
    case 'ArrowDown':
      next = addDays(focused, 7);
      break;
    case 'Home':
      next = startOfWeek(focused, { weekStartsOn });
      break;
    case 'End':
      next = startOfDay(endOfWeek(focused, { weekStartsOn }));
      break;
    case 'PageUp':
      next = addMonths(focused, shiftKey ? -12 : -1);
      break;
    case 'PageDown':
      next = addMonths(focused, shiftKey ? 12 : 1);
      break;
    default:
      return null;
  }
  return clampToBounds(next, bounds);
};

/** Whether the month nav may move `months` (±) from the shown window. */
export const canShiftMonths = (
  firstShown: Date,
  lastShown: Date,
  months: number,
  { minDate, maxDate }: DateBounds
) => {
  if (months < 0) {
    return !minDate || isBefore(startOfDay(minDate), startOfMonth(firstShown));
  }
  return !maxDate || isAfter(startOfDay(maxDate), endOfMonth(lastShown));
};

const INTL_LOCALE: Record<SupportedLanguage, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  es: 'es-ES',
};

export const toIntlLocale = (language: SupportedLanguage) =>
  INTL_LOCALE[language] ?? INTL_LOCALE.en;

/** 「2026년 11월 29일 일요일」 / "Sunday, November 29, 2026" / 「2026年11月29日日曜日」 */
export const formatDayLabel = (date: Date, language: SupportedLanguage) =>
  new Intl.DateTimeFormat(toIntlLocale(language), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date);

/** 「2026년 11월」 / "November 2026" / 「2026年11月」 */
export const formatMonthLabel = (date: Date, language: SupportedLanguage) =>
  new Intl.DateTimeFormat(toIntlLocale(language), {
    year: 'numeric',
    month: 'long',
  }).format(date);

/** 「일요일」 / "Sunday": the column header's name; the cell shows the short one. */
export const formatWeekdayLabel = (date: Date, language: SupportedLanguage) =>
  new Intl.DateTimeFormat(toIntlLocale(language), { weekday: 'long' }).format(
    date
  );

export type CalendarLabelKey =
  | 'date_picker_prev_month'
  | 'date_picker_next_month'
  | 'date_picker_prev_year'
  | 'date_picker_next_year'
  | 'date_picker_keyboard_hint';

/**
 * A calendar control's name in the language the calendar draws its month and
 * weekday names in (the provider's `language`), from the library's own
 * `Defaults.translations.json`.
 */
export const calendarLabel = (
  key: CalendarLabelKey,
  language: SupportedLanguage
): string => {
  const entry = (
    defaultTranslations as Record<string, Partial<Record<string, string>>>
  )[key];
  return entry?.[language] ?? entry?.en ?? key;
};
