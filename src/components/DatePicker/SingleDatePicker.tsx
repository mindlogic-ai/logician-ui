'use client';

import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import { Popover, Portal } from '@chakra-ui/react';
import { format } from 'date-fns';

import useLanguage from '@/hooks/useLanguage';
import { useTranslate } from '@/hooks/useTranslate';

import { FieldTrigger } from '../FieldTrigger';
import {
  getDateFnsLocale,
  getDayNames,
  getDefaultFullDateFormat,
} from '../MonthPicker/constants';
import { DatePickerCalendar } from './DatePicker.calendar';
import { calendarLabel } from './DatePicker.calendar.utils';
import { calendarStartElement, toFieldTriggerSize } from './DatePicker.trigger';
import type { SingleDatePickerProps } from './DatePicker.types';

/** What the upstream picker drew its popover body with; kept as the look. */
const POPOVER_BODY_PROPS = {
  rounded: 'md',
  borderColor: 'border',
  borderWidth: 1,
  paddingX: '3',
  paddingY: '2',
} as const;

/** Everything in the open dialog that Tab can land on, in DOM order. */
const tabbables = (root: HTMLElement) =>
  [
    ...root.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [tabindex="0"]'
    ),
  ].filter((el) => !el.closest('[aria-hidden="true"]'));

/**
 * A date field: a `FieldTrigger` that opens a calendar dialog.
 *
 * The calendar is our own (WAI-ARIA APG date picker dialog) rather than
 * `chakra-dayzed-datepicker`'s, whose arrow keys walked every button in the
 * document, whose names were hard-coded English, and whose month offset
 * survived a selection. Props and `propsConfigs` keep that library's shape.
 */
export const SingleDatePicker = ({
  date: selectedDate,
  onDateChange,
  minDate,
  maxDate,
  disabled,
  disabledDates,
  configs,
  propsConfigs,
  usePortal = true,
  portalRef,
  defaultIsOpen = false,
  closeOnSelect = true,
  id,
  size,
  placeholder,
}: SingleDatePickerProps) => {
  const { language } = useLanguage();
  const translate = useTranslate();
  const [open, setOpen] = useState(defaultIsOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const triggerId = id ?? `datepicker-trigger-${generatedId}`;
  const titleId = `datepicker-title-${generatedId}`;
  const descriptionId = `datepicker-description-${generatedId}`;

  const { triggerBtnProps, popoverCompProps } = propsConfigs ?? {};
  const dateFormat = configs?.dateFormat ?? getDefaultFullDateFormat(language);
  const dateFnsLocale = getDateFnsLocale(language);
  const dayNames = useMemo(
    () => configs?.dayNames ?? getDayNames(language),
    [configs?.dayNames, language]
  );

  const mergedPropsConfigs = useMemo(
    () => ({
      ...propsConfigs,
      calendarPanelProps: {
        ...propsConfigs?.calendarPanelProps,
        wrapperProps: {
          gap: 4,
          ...propsConfigs?.calendarPanelProps?.wrapperProps,
        },
        dividerProps: {
          display: 'none',
          ...propsConfigs?.calendarPanelProps?.dividerProps,
        },
        contentProps: {
          borderWidth: 0,
          p: 4,
          ...propsConfigs?.calendarPanelProps?.contentProps,
        },
        bodyProps: {
          gap: 0,
          rowGap: 1,
          ...propsConfigs?.calendarPanelProps?.bodyProps,
        },
      },
      dateNavBtnProps: {
        color: 'primary.main',
        ...propsConfigs?.dateNavBtnProps,
      },
      weekdayLabelProps: {
        mb: 2,
        color: 'fg.muted',
        fontWeight: 'regular',
        ...propsConfigs?.weekdayLabelProps,
      },
      dayOfMonthBtnProps: {
        ...propsConfigs?.dayOfMonthBtnProps,
        defaultBtnProps: {
          width: 34,
          height: 34,
          color: 'fg.default',
          fontSize: 'sm',
          fontWeight: 'regular',
          ...propsConfigs?.dayOfMonthBtnProps?.defaultBtnProps,
          _hover: {
            background: 'primary.wash',
            ...propsConfigs?.dayOfMonthBtnProps?.defaultBtnProps?._hover,
          },
        },
        todayBtnProps: {
          fontWeight: 'semibold',
          boxShadow: 'inset 0 0 0 1px var(--chakra-colors-border-strong)',
          ...propsConfigs?.dayOfMonthBtnProps?.todayBtnProps,
        },
        selectedBtnProps: {
          color: 'fg.onPrimary',
          border: 'none',
          background: 'primary.main',
          borderRadius: 'full',
          ...propsConfigs?.dayOfMonthBtnProps?.selectedBtnProps,
        },
      },
    }),
    [propsConfigs]
  );

  const focusTrigger = useCallback(() => {
    // After the content unmounts, so the popover's own focus pass is done.
    requestAnimationFrame(() => document.getElementById(triggerId)?.focus());
  }, [triggerId]);

  const handleSelect = (date: Date) => {
    onDateChange(date);
    if (closeOnSelect) {
      setOpen(false);
      focusTrigger();
    }
  };

  // APG dialog: Tab and Shift+Tab cycle inside the open calendar.
  const trapTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !contentRef.current) return;
    const items = tabbables(contentRef.current);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (
      event.shiftKey &&
      (active === first || !items.includes(active as HTMLElement))
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const dialogName =
    typeof placeholder === 'string' && placeholder
      ? placeholder
      : (translate('date_placeholder') as string);

  const content = (
    <Popover.Positioner>
      <Popover.Content
        ref={contentRef}
        width="100%"
        boxShadow="lg"
        aria-modal="true"
        // Zag only points at the title and description once it has noticed
        // them rendered, a frame or more later (and not always in tests);
        // point at them from the first paint.
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onKeyDown={trapTab}
        {...popoverCompProps?.popoverContentProps}
      >
        {/* The dialog's name and description, visually hidden: an
            `aria-labelledby` must point at a part that is rendered
            (ACCESSIBILITY.md §1). */}
        <Popover.Title srOnly>{dialogName}</Popover.Title>
        <Popover.Description srOnly>
          {calendarLabel('date_picker_keyboard_hint', language)}
        </Popover.Description>
        <Popover.Arrow>
          <Popover.ArrowTip />
        </Popover.Arrow>
        <Popover.Body
          {...POPOVER_BODY_PROPS}
          {...popoverCompProps?.popoverBodyProps}
        >
          <DatePickerCalendar
            selected={selectedDate}
            onSelect={handleSelect}
            minDate={minDate}
            maxDate={maxDate}
            disabledDates={disabledDates}
            language={language}
            weekStartsOn={configs?.firstDayOfWeek ?? 0}
            monthsToDisplay={configs?.monthsToDisplay ?? 1}
            dayNames={dayNames}
            monthNames={configs?.monthNames}
            propsConfigs={mergedPropsConfigs}
          />
        </Popover.Body>
      </Popover.Content>
    </Popover.Positioner>
  );

  return (
    <Popover.Root
      ids={{ trigger: triggerId, title: titleId, description: descriptionId }}
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      lazyMount
      unmountOnExit
      initialFocusEl={() =>
        contentRef.current?.querySelector<HTMLElement>(
          '[data-part="day"][tabindex="0"]'
        ) ?? null
      }
      {...popoverCompProps?.popoverRootProps}
    >
      <Popover.Trigger asChild>
        <FieldTrigger
          placeholder={placeholder ?? translate('date_placeholder')}
          size={toFieldTriggerSize(size)}
          startElement={calendarStartElement}
          indicator={null}
          disabled={disabled}
          {...triggerBtnProps}
        >
          {selectedDate
            ? format(selectedDate, dateFormat, { locale: dateFnsLocale })
            : ''}
        </FieldTrigger>
      </Popover.Trigger>
      {usePortal ? <Portal container={portalRef}>{content}</Portal> : content}
    </Popover.Root>
  );
};
