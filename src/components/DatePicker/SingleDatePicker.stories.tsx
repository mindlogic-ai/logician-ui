import { useState } from 'react';
import { Box, Grid, Portal } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';

import { formatDateByLocale } from '@/utils/formatDateByLocale';

import { Button } from '../Button';
import {
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from '../Modal';
import { Popover } from '../Popover';
import { SelectField } from '../Select';
import { Text } from '../Typography';
import { RangeDatePicker } from './RangeDatePicker';
import { SingleDatePicker } from './SingleDatePicker';

const meta = {
  title: 'Components/DatePicker/SingleDatePicker',
  component: SingleDatePicker,
  render: (args) => {
    const [date, setDate] = useState(new Date());

    return (
      <>
        <Box mb={2}>
          <SingleDatePicker {...args} date={date} onDateChange={setDate} />
        </Box>
        <Text>Selected Date: {formatDateByLocale(date)}</Text>
      </>
    );
  },
} satisfies Meta<typeof SingleDatePicker>;

export default meta;
type Story = StoryObj<typeof SingleDatePicker>;

export const Basic: Story = {};

/** Nothing picked: the placeholder, in `fg.placeholder`, as on a Select. */
export const Empty: Story = {
  render: (args) => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <SingleDatePicker
        {...args}
        date={date}
        onDateChange={setDate}
        placeholder="만료일"
      />
    );
  },
};

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;
const PERIODS = [
  { label: '최근 7일', value: '7d' },
  { label: '최근 30일', value: '30d' },
];
const OCT_1 = new Date(2026, 9, 1);
const OCT_22 = new Date(2026, 9, 22);

/**
 * Both pickers, empty and with a value, beside a `SelectField` of the same
 * size. The trigger is a `FieldTrigger`: Select's height, field padding,
 * type and outline, with the calendar ahead of the date (chevron-sized, in
 * the chevron's colour) and no chevron.
 */
export const BesideSelect: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Grid
      templateColumns="max-content repeat(5, max-content)"
      columnGap={3}
      rowGap={4}
      alignItems="center"
      data-testid="beside-select"
    >
      <span />
      {[
        'SelectField',
        'Single · empty',
        'Single',
        'Range · empty',
        'Range',
      ].map((label) => (
        <Text key={label} fontSize="sm" color="fg.muted">
          {label}
        </Text>
      ))}
      {SIZES.map((size) => (
        <Box key={size} display="contents">
          <Text fontSize="sm" color="fg.muted">
            {size}
          </Text>
          <Box w="12rem">
            <SelectField size={size} options={PERIODS} placeholder="기간" />
          </Box>
          <SingleDatePicker size={size} onDateChange={() => {}} />
          <SingleDatePicker size={size} date={OCT_1} onDateChange={() => {}} />
          <RangeDatePicker
            size={size}
            selectedDates={[]}
            onDateChange={() => {}}
          />
          <RangeDatePicker
            size={size}
            selectedDates={[OCT_1, OCT_22]}
            onDateChange={() => {}}
          />
        </Box>
      ))}
    </Grid>
  ),
};

/**
 * Open on load: `minDate`/`maxDate` and `disabledDates` (announced as
 * `aria-disabled`, still reachable by the arrows), today (`aria-current`)
 * and the picked day (`aria-selected`). Try the keyboard: arrows, Home/End,
 * PageUp/PageDown, Tab, Escape.
 */
export const BoundsAndKeyboard: Story = {
  parameters: { layout: 'padded' },
  render: (args) => {
    const today = new Date();
    const [date, setDate] = useState<Date | undefined>(
      new Date(today.getFullYear(), today.getMonth(), 20)
    );
    return (
      <Box minH="420px">
        <SingleDatePicker
          {...args}
          defaultIsOpen
          usePortal={false}
          date={date}
          onDateChange={setDate}
          placeholder="만료일"
          minDate={new Date(today.getFullYear(), today.getMonth(), 5)}
          maxDate={new Date(today.getFullYear(), today.getMonth() + 2, 10)}
          disabledDates={
            new Set([
              new Date(today.getFullYear(), today.getMonth(), 25).getTime(),
            ])
          }
        />
      </Box>
    );
  },
};

/**
 * Inside a `Modal`, as in FactChat's API key form (만료일 「직접 입력」).
 * The Modal traps focus; the calendar is a nested layer, so arrows,
 * Home/End, PageUp/PageDown and Tab work in it, Escape closes only the
 * calendar, and the Modal stays open.
 */
export const InModal: Story = {
  parameters: { layout: 'padded' },
  render: (args) => {
    const [open, setOpen] = useState(true);
    const [date, setDate] = useState<Date | undefined>(new Date(2027, 11, 10));
    return (
      <>
        <Button onClick={() => setOpen(true)}>모달 열기</Button>
        <Modal open={open} onOpenChange={(e) => setOpen(e.open)}>
          <ModalContent>
            <ModalHeader>API 키 만들기</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <SingleDatePicker
                {...args}
                date={date}
                onDateChange={setDate}
                placeholder="만료일"
                minDate={new Date(2026, 0, 1)}
              />
              <Text mt={2} data-testid="picked">
                {date ? formatDateByLocale(date) : '-'}
              </Text>
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                취소
              </Button>
              <Button variant="primary">생성하기</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </>
    );
  },
};

/**
 * Inside a `Popover`, as in FactChat's API key expiry editor: the calendar
 * opens from a field that is itself in a popover.
 */
export const InPopover: Story = {
  parameters: { layout: 'padded' },
  render: (args) => {
    const [date, setDate] = useState<Date | undefined>(new Date(2027, 11, 10));
    return (
      <Box minH="520px">
        <Popover defaultOpen lazyMount unmountOnExit>
          <Popover.Trigger asChild>
            <Button variant="secondary">만료일 변경</Button>
          </Popover.Trigger>
          <Portal>
            <Popover.Content>
              <Popover.Body p={4}>
                <SingleDatePicker
                  {...args}
                  date={date}
                  onDateChange={setDate}
                  placeholder="만료일"
                />
                <Text mt={2} data-testid="picked">
                  {date ? formatDateByLocale(date) : '-'}
                </Text>
              </Popover.Body>
            </Popover.Content>
          </Portal>
        </Popover>
      </Box>
    );
  },
};
