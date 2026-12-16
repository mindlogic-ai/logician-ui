'use client';

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Box,
  Button,
  type ButtonProps,
  Heading,
  HStack,
  Separator,
  Stack,
  VStack,
} from '@chakra-ui/react';
import { addMonths, isBefore, startOfMonth } from 'date-fns';

import { focusRing } from '@/utils/focusRing';

import type { SupportedLanguage } from '../MonthPicker/constants';
import {
  calendarLabel,
  canShiftMonths,
  clampToBounds,
  type DateBounds,
  formatDayLabel,
  formatMonthLabel,
  formatWeekdayLabel,
  getInitialFocusDate,
  getKeyTarget,
  getMonthWeeks,
  type WeekStart,
} from './DatePicker.calendar.utils';
import type { DatePickerPropsConfigs } from './DatePicker.types';

export interface DatePickerCalendarProps extends DateBounds {
  selected?: Date;
  onSelect: (date: Date) => void;
  language: SupportedLanguage;
  weekStartsOn: WeekStart;
  monthsToDisplay: number;
  /** Short weekday names, Sunday first (the cells show these). */
  dayNames: string[];
  /**
   * The caller's own month names, if it passed any. Without them the heading
   * is the locale's month-year (「2026년 11월」), the same string the grid is
   * named by.
   */
  monthNames?: string[];
  propsConfigs?: DatePickerPropsConfigs;
}

/**
 * The single date picker's calendar: a WAI-ARIA APG date grid.
 *
 * - One day is tabbable (roving `tabIndex`); the arrows, Home/End and
 *   PageUp/PageDown move it between the grid's own days and never anywhere
 *   else on the page. Crossing a month edge shows that month.
 * - Each day is a `gridcell` named by its full localized date, with
 *   `aria-selected`, `aria-disabled` and `aria-current="date"` for today.
 * - It mounts each time the popover opens (`lazyMount` + `unmountOnExit`), so
 *   the month it shows is derived from the props at that moment.
 */
export const DatePickerCalendar = ({
  selected,
  onSelect,
  language,
  weekStartsOn,
  monthsToDisplay,
  dayNames,
  monthNames,
  propsConfigs,
  minDate,
  maxDate,
  disabledDates,
}: DatePickerCalendarProps) => {
  const bounds = useMemo(
    () => ({ minDate, maxDate, disabledDates }),
    [minDate, maxDate, disabledDates]
  );
  const months = Math.max(1, monthsToDisplay);
  const [focused, setFocused] = useState(() =>
    getInitialFocusDate(selected, bounds)
  );
  const [firstMonth, setFirstMonth] = useState(() => startOfMonth(focused));
  const lastMonth = addMonths(firstMonth, months - 1);
  const panelRef = useRef<HTMLDivElement>(null);
  const moveFocusToDay = useRef(false);
  const idBase = useId();

  /** Focus `date`, scrolling the shown months just enough to include it. */
  const focusDate = useCallback(
    (date: Date) => {
      setFocused(date);
      setFirstMonth((first) => {
        const month = startOfMonth(date);
        if (isBefore(month, first)) return month;
        const last = addMonths(first, months - 1);
        if (isBefore(last, month)) return addMonths(month, -(months - 1));
        return first;
      });
    },
    [months]
  );

  useEffect(() => {
    if (!moveFocusToDay.current) return;
    moveFocusToDay.current = false;
    panelRef.current
      ?.querySelector<HTMLElement>('[data-part="day"][tabindex="0"]')
      ?.focus();
  }, [focused, firstMonth]);

  const select = (day: { date: Date; disabled: boolean }) => {
    if (day.disabled) return;
    onSelect(day.date);
  };

  const onGridKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    days: Map<string, { date: Date; disabled: boolean }>
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const key = (event.target as HTMLElement).dataset.day;
      const day = key ? days.get(key) : undefined;
      if (day) select(day);
      return;
    }
    const next = getKeyTarget(event.key, focused, {
      ...bounds,
      weekStartsOn,
      shiftKey: event.shiftKey,
    });
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    moveFocusToDay.current = true;
    focusDate(next);
  };

  /** Month nav: same day, `n` months over, kept inside the bounds. */
  const shift = (n: number) => {
    const next = clampToBounds(addMonths(focused, n), bounds);
    setFocused(next);
    setFirstMonth((first) => {
      const moved = addMonths(first, n);
      const month = startOfMonth(next);
      // A clamp can land outside the moved window; show the clamped day.
      if (isBefore(month, moved)) return month;
      if (isBefore(addMonths(moved, months - 1), month)) {
        return addMonths(month, -(months - 1));
      }
      return moved;
    });
  };

  const styleBtnProps = useMemo(() => {
    const { defaultBtnProps, selectedBtnProps, todayBtnProps } =
      propsConfigs?.dayOfMonthBtnProps ?? {};
    const halfGap = 0.125;
    return {
      defaultBtnProps: {
        size: 'xs',
        rounded: 'md',
        variant: 'ghost',
        position: 'relative',
        ...defaultBtnProps,
        // Grow the hit area into the grid gap without growing the day.
        _after: {
          content: "''",
          position: 'absolute',
          inset: `-${halfGap}rem`,
          borderWidth: `${halfGap}rem`,
          borderColor: 'transparent',
          ...(defaultBtnProps?._after as object),
        },
        _hover: {
          ...(defaultBtnProps?._hover as object),
          _disabled: { bg: 'transparent' },
        },
      } as ButtonProps,
      selectedBtnProps: selectedBtnProps ?? {},
      todayBtnProps: todayBtnProps ?? {},
    };
  }, [propsConfigs?.dayOfMonthBtnProps]);

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const index = (weekStartsOn + i) % 7;
        // 2024-01-07 is a Sunday.
        const date = new Date(2024, 0, 7 + index);
        return {
          short: dayNames[index],
          long: formatWeekdayLabel(date, language),
        };
      }),
    [dayNames, language, weekStartsOn]
  );

  const navBtn = (
    n: number,
    key: Parameters<typeof calendarLabel>[0],
    glyph: string
  ) => (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-label={calendarLabel(key, language)}
      disabled={!canShiftMonths(firstMonth, lastMonth, n, bounds)}
      onClick={() => shift(n)}
      {...propsConfigs?.dateNavBtnProps}
    >
      <span aria-hidden="true">{glyph}</span>
    </Button>
  );

  const cfg = propsConfigs?.calendarPanelProps;

  return (
    <Stack
      ref={panelRef}
      className="datepicker-calendar"
      direction={['column', 'column', 'row']}
      {...cfg?.wrapperProps}
    >
      {Array.from({ length: months }, (_, i) => {
        const month = addMonths(firstMonth, i);
        const weeks = getMonthWeeks(month, {
          ...bounds,
          selected,
          weekStartsOn,
        });
        const days = new Map(
          weeks.flat().map((day) => [day.key, day] as const)
        );
        const headingId = `${idBase}-heading-${i}`;
        const monthLabel = formatMonthLabel(month, language);
        return (
          <VStack
            key={monthLabel}
            height="100%"
            borderWidth="1px"
            padding="0.5rem 0.75rem"
            {...cfg?.contentProps}
          >
            <HStack {...cfg?.headerProps}>
              {i === 0 && navBtn(-12, 'date_picker_prev_year', '<<')}
              {i === 0 && navBtn(-1, 'date_picker_prev_month', '<')}
              <Heading
                id={headingId}
                size="sm"
                minWidth="5rem"
                textAlign="center"
                aria-live="polite"
                {...propsConfigs?.dateHeadingProps}
              >
                {monthNames
                  ? `${monthNames[month.getMonth()]} ${month.getFullYear()}`
                  : monthLabel}
              </Heading>
              {i === months - 1 && navBtn(1, 'date_picker_next_month', '>')}
              {i === months - 1 && navBtn(12, 'date_picker_next_year', '>>')}
            </HStack>
            <Separator width="full" {...cfg?.dividerProps} />
            <Box
              role="grid"
              aria-label={monthLabel}
              display="flex"
              flexDirection="column"
              gap={1}
              textAlign="center"
              onKeyDown={(e) => onGridKeyDown(e, days)}
              {...cfg?.bodyProps}
            >
              <Box
                role="row"
                display="grid"
                gridTemplateColumns="repeat(7, 1fr)"
              >
                {weekdays.map((day) => (
                  <Box
                    key={day.long}
                    role="columnheader"
                    // Shows 「일」, is named 「일요일」.
                    aria-label={day.long}
                    fontSize="sm"
                    fontWeight="semibold"
                    {...propsConfigs?.weekdayLabelProps}
                  >
                    {day.short}
                  </Box>
                ))}
              </Box>
              {weeks.map((week) => (
                <Box
                  key={week[0].key}
                  role="row"
                  display="grid"
                  gridTemplateColumns="repeat(7, 1fr)"
                >
                  {week.map((day) => {
                    // A day of the neighbouring month is clickable, but the
                    // keyboard lands on the month's own copy of it.
                    const tabbable =
                      day.inMonth && day.date.getTime() === focused.getTime();
                    return (
                      <Button
                        key={day.key}
                        asChild
                        // Button's own `type="button"` is not an attribute a
                        // <div> may carry (KWCAG 5.4.1.1 마크업 오류 방지).
                        type={undefined}
                        {...styleBtnProps.defaultBtnProps}
                        {...(day.selected
                          ? styleBtnProps.selectedBtnProps
                          : {})}
                        {...(day.today ? styleBtnProps.todayBtnProps : {})}
                        {...focusRing}
                      >
                        <div
                          role="gridcell"
                          data-part="day"
                          data-day={day.key}
                          data-outside-month={day.inMonth ? undefined : ''}
                          tabIndex={tabbable ? 0 : -1}
                          aria-label={formatDayLabel(day.date, language)}
                          aria-selected={day.selected}
                          aria-disabled={day.disabled || undefined}
                          aria-current={day.today ? 'date' : undefined}
                          onClick={() => select(day)}
                          onFocus={() => {
                            if (
                              day.inMonth &&
                              day.date.getTime() !== focused.getTime()
                            ) {
                              setFocused(day.date);
                            }
                          }}
                        >
                          {day.date.getDate()}
                        </div>
                      </Button>
                    );
                  })}
                </Box>
              ))}
            </Box>
          </VStack>
        );
      })}
    </Stack>
  );
};
