import { Popover } from '@chakra-ui/react';
import { RangeDatepicker as BaseRangeDatePicker } from 'chakra-dayzed-datepicker';
import { format } from 'date-fns';

import useLanguage from '@/hooks/useLanguage';
import { useTranslate } from '@/hooks/useTranslate';

import { FieldTrigger } from '../FieldTrigger';
import {
  getDateFnsLocale,
  getDayNames,
  getDefaultFullDateFormat,
  getMonthNames,
} from '../MonthPicker/constants';
import { calendarStartElement, toFieldTriggerSize } from './DatePicker.trigger';
import type { RangeDatePickerProps } from './DatePicker.types';

/**
 * `chakra-dayzed-datepicker` gives every month its own `<<` `<` `>` `>>`, but
 * all of them move the one shared offset, so the left month's `<<` moves the
 * right month too. Keep the back buttons on the first month and the forward
 * buttons on the last, the way two-month range pickers read: one pair of
 * controls for the pair of months. `visibility: hidden` keeps each header's
 * layout, so the month names stay centred and the months stay aligned. With a
 * single month (`monthsToDisplay: 1`) it is both first and last and keeps all
 * four. The buttons are picked by the `aria-label` the library gives them.
 */
const navPerPanelCss = {
  '& > div:not(:last-child) button[aria-label^="Go forward"], & > div:not(:first-child) button[aria-label^="Go back"]':
    { visibility: 'hidden' },
};

export const RangeDatePicker = ({
  propsConfigs,
  configs,
  usePortal = true,
  size,
  placeholder,
  ...rest
}: RangeDatePickerProps) => {
  const { language } = useLanguage();
  const translate = useTranslate();
  const { triggerBtnProps, ...libPropsConfigs } = propsConfigs ?? {};
  const dateFormat = configs?.dateFormat ?? getDefaultFullDateFormat(language);
  const dateFnsLocale = getDateFnsLocale(language);

  return (
    <BaseRangeDatePicker
      usePortal={usePortal}
      {...rest}
      configs={{
        monthNames: getMonthNames(language, 'LLLL'),
        dayNames: getDayNames(language),
        ...configs,
        dateFormat,
      }}
      propsConfigs={{
        inputProps: {
          color: 'fg.default',
          ...propsConfigs?.inputProps,
        },
        popoverCompProps: {
          popoverBodyProps: {
            border: 'none',
            ...propsConfigs?.popoverCompProps?.popoverBodyProps,
          },
          popoverContentProps: {
            p: 2,
            borderRadius: 16,
            boxShadow: 'lg',
            border: 'none',
            borderWidth: 0,
            // Flip the popover surface with the mode; gray.0 stayed white and
            // framed the (already dark) calendars in dark mode. bg.surface keeps
            // the same light value and resolves to gray.1400 under .dark.
            bg: 'bg.surface',
            ...propsConfigs?.popoverCompProps?.popoverContentProps,
          },
          ...propsConfigs?.popoverCompProps,
        },
        calendarPanelProps: {
          wrapperProps: {
            gap: 4,
            border: 'none',
            css: navPerPanelCss,
            ...propsConfigs?.calendarPanelProps?.wrapperProps,
          },
          dividerProps: {
            display: 'none',
            ...propsConfigs?.calendarPanelProps?.dividerProps,
          },
          contentProps: {
            px: 6,
            py: 4,
            borderWidth: '1px',
            borderColor: 'border.default',
            borderRadius: 16,
            bg: 'bg.surface',
            ...propsConfigs?.calendarPanelProps?.contentProps,
          },
          bodyProps: {
            gap: 0,
            rowGap: 1,
            ...propsConfigs?.calendarPanelProps?.bodyProps,
          },
          ...propsConfigs?.calendarPanelProps,
        },
        dateNavBtnProps: {
          color: 'primary.main',
          ...propsConfigs?.dateNavBtnProps,
        },
        weekdayLabelProps: {
          mb: 2,
          color: 'fg.muted',
          fontSize: 'sm',
          fontWeight: 'regular',
          ...propsConfigs?.weekdayLabelProps,
        },
        dayOfMonthBtnProps: {
          defaultBtnProps: {
            width: 34,
            height: 34,
            color: 'fg.default',
            fontWeight: 'regular',
            _hover: {
              background: 'primary.wash',
              ...propsConfigs?.dayOfMonthBtnProps?.defaultBtnProps?._hover,
            },
            ...propsConfigs?.dayOfMonthBtnProps?.defaultBtnProps,
          },
          todayBtnProps: {
            fontWeight: 'semibold',
            boxShadow: 'inset 0 0 0 1px var(--chakra-colors-border-strong)',
            ...propsConfigs?.dayOfMonthBtnProps?.todayBtnProps,
          },
          selectedBtnProps: {
            color: 'fg.onPrimary',
            background: 'primary.main',
            fontWeight: 'semibold',
            position: 'relative',
            border: 'none',
            borderRadius: 'full',
            ...propsConfigs?.dayOfMonthBtnProps?.selectedBtnProps,
          },
          isInRangeBtnProps: {
            color: 'fg.default',
            background: 'primary.selected',
            borderRadius: 'none',
            css: {
              // pressed="true" 직전의 pressed="false" 요소에 borderRight
              '&[aria-pressed="false"]:has(+ &[aria-pressed="true"])': {
                borderRightRadius: 'sm',
              },
              // pressed="true" 직후의 pressed="false" 요소에 borderLeft
              '&[aria-pressed="true"] + &[aria-pressed="false"]': {
                borderLeftRadius: 'sm',
              },
              // week row의 왼쪽 테두리
              '&[aria-pressed="false"]:nth-child(7n + 1)': {
                borderLeftRadius: 'sm',
              },
              // week row 오른쪽 테두리
              '&[aria-pressed="false"]:nth-child(7n)': {
                borderRightRadius: 'sm',
              },
            },
            ...propsConfigs?.dayOfMonthBtnProps?.isInRangeBtnProps,
          },
          ...propsConfigs?.dayOfMonthBtnProps,
        },
        ...libPropsConfigs,
      }}
    >
      {(selectedDates) => (
        <Popover.Trigger asChild>
          <FieldTrigger
            placeholder={placeholder ?? translate('date_range_placeholder')}
            size={toFieldTriggerSize(size)}
            startElement={calendarStartElement}
            indicator={null}
            // The library only disables its own trigger; this one is ours.
            disabled={rest.disabled}
            {...triggerBtnProps}
          >
            {selectedDates && selectedDates.length > 0
              ? selectedDates.length === 1
                ? `${format(selectedDates[0], dateFormat, { locale: dateFnsLocale })} - `
                : `${format(selectedDates[0], dateFormat, { locale: dateFnsLocale })} - ${format(selectedDates[1], dateFormat, { locale: dateFnsLocale })}`
              : ''}
          </FieldTrigger>
        </Popover.Trigger>
      )}
    </BaseRangeDatePicker>
  );
};
