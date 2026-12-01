import { Popover } from '@chakra-ui/react';
import { SingleDatepicker } from 'chakra-dayzed-datepicker';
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
import { hideYearNavCss } from './DatePicker.nav';
import { calendarStartElement, toFieldTriggerSize } from './DatePicker.trigger';
import type { SingleDatePickerProps } from './DatePicker.types';

export const SingleDatePicker = ({
  propsConfigs,
  configs,
  usePortal = true,
  size,
  placeholder,
  ...rest
}: SingleDatePickerProps) => {
  const { language } = useLanguage();
  const translate = useTranslate();
  const { triggerBtnProps, ...libPropsConfigs } = propsConfigs ?? {};
  const dateFormat = configs?.dateFormat ?? getDefaultFullDateFormat(language);
  const dateFnsLocale = getDateFnsLocale(language);

  return (
    <SingleDatepicker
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
          popoverContentProps: {
            boxShadow: 'lg',
            ...propsConfigs?.popoverCompProps?.popoverContentProps,
          },
          ...propsConfigs?.popoverCompProps,
        },
        calendarPanelProps: {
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
          headerProps: {
            css: hideYearNavCss,
            ...propsConfigs?.calendarPanelProps?.headerProps,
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
          fontWeight: 'regular',
          ...propsConfigs?.weekdayLabelProps,
        },
        dayOfMonthBtnProps: {
          defaultBtnProps: {
            width: 34,
            height: 34,
            color: 'fg.default',
            fontSize: 'sm',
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
            border: 'none',
            background: 'primary.main',
            borderRadius: 'full',
            ...propsConfigs?.dayOfMonthBtnProps?.selectedBtnProps,
          },
          ...propsConfigs?.dayOfMonthBtnProps,
        },
        ...libPropsConfigs,
      }}
    >
      {(selectedDate) => (
        <Popover.Trigger asChild>
          <FieldTrigger
            placeholder={placeholder ?? translate('date_placeholder')}
            size={toFieldTriggerSize(size)}
            startElement={calendarStartElement}
            indicator={null}
            // The library only disables its own trigger; this one is ours.
            disabled={rest.disabled}
            {...triggerBtnProps}
          >
            {selectedDate
              ? format(selectedDate, dateFormat, { locale: dateFnsLocale })
              : ''}
          </FieldTrigger>
        </Popover.Trigger>
      )}
    </SingleDatepicker>
  );
};
