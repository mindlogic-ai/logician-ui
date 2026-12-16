import { useState } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LanguageContext } from '@/hooks/useLanguage';
import { useLayoutForFocusTrap } from '@/test-support/layout';

import { system } from '../../theme';
import { Button } from '../Button';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from '../Modal';
import { Popover } from '../Popover';
import { SingleDatePicker } from '.';

/**
 * The calendar opened from inside a Modal (a Chakra Dialog with its own focus
 * trap) and from inside a Popover, as FactChat's API key form and expiry
 * editor do. In 5.0.0-alpha.50 the Modal's trap pulled every focus moved into
 * the calendar back to the trigger, so none of its keys worked there.
 */

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 15, 14, 30));
});
afterEach(() => {
  vi.useRealTimers();
});
useLayoutForFocusTrap();

const Picker = ({ defaultIsOpen = false }: { defaultIsOpen?: boolean }) => {
  const [date, setDate] = useState<Date | undefined>(new Date(2027, 11, 10));
  return (
    <SingleDatePicker
      date={date}
      onDateChange={setDate}
      placeholder="만료일"
      defaultIsOpen={defaultIsOpen}
    />
  );
};

const InModal = ({ defaultIsOpen }: { defaultIsOpen?: boolean }) => {
  const [open, setOpen] = useState(true);
  return (
    <ChakraProvider value={system}>
      <LanguageContext.Provider value={{ language: 'ko' }}>
        <Modal open={open} onOpenChange={(e) => setOpen(e.open)}>
          <ModalContent>
            <ModalHeader>API 키 만들기</ModalHeader>
            <ModalBody>
              <Picker defaultIsOpen={defaultIsOpen} />
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary">취소</Button>
              <Button variant="primary">생성하기</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </LanguageContext.Provider>
    </ChakraProvider>
  );
};

const InPopover = ({ defaultIsOpen }: { defaultIsOpen?: boolean }) => (
  <ChakraProvider value={system}>
    <LanguageContext.Provider value={{ language: 'ko' }}>
      <Popover defaultOpen>
        <Popover.Trigger asChild>
          <button type="button">만료일 변경</button>
        </Popover.Trigger>
        <Popover.Content aria-label="만료일 변경">
          <Popover.Body>
            <Picker defaultIsOpen={defaultIsOpen} />
          </Popover.Body>
        </Popover.Content>
      </Popover>
    </LanguageContext.Provider>
  </ChakraProvider>
);

const trigger = () =>
  document.querySelector<HTMLElement>('[id^="datepicker-trigger"]')!;
const modal = () =>
  document.querySelector<HTMLElement>(
    '[data-scope="dialog"][data-part="content"]'
  );
const calendar = () =>
  screen.queryByRole('grid')?.closest<HTMLElement>('[role="dialog"]') ?? null;
const active = () => document.activeElement as HTMLElement;

const openByKeyboard = async (user: ReturnType<typeof userEvent.setup>) => {
  await waitFor(() => expect(trigger()).not.toBeNull());
  trigger().focus();
  await user.keyboard('{Enter}');
  await waitFor(() => expect(calendar()).not.toBeNull());
  await waitFor(() => expect(calendar()!.contains(active())).toBe(true));
};

describe('inside a Modal', () => {
  it('opening moves focus to the selected day, and the keys move it', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    expect(active()).toHaveAttribute('data-day', '2027-12-10');
    await user.keyboard('{ArrowRight}');
    expect(active()).toHaveAttribute('data-day', '2027-12-11');
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveAttribute('data-day', '2027-12-18');
    await user.keyboard('{Home}');
    expect(active()).toHaveAttribute('data-day', '2027-12-12');
    await user.keyboard('{End}');
    expect(active()).toHaveAttribute('data-day', '2027-12-18');
    await user.keyboard('{PageDown}');
    expect(active()).toHaveAttribute('data-day', '2028-01-18');
    await user.keyboard('{PageUp}');
    expect(active()).toHaveAttribute('data-day', '2027-12-18');
  });

  it('a day focused programmatically keeps focus (the Modal does not pull it back)', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    const day = calendar()!.querySelector<HTMLElement>(
      '[data-day="2027-12-20"]'
    )!;
    day.focus();
    await new Promise((r) => setTimeout(r, 50));
    expect(active()).toBe(day);
  });

  it('Tab stays in the calendar, never reaching the Modal footer', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    const footer = within(modal()!).getByRole('button', {
      name: '취소',
      hidden: true,
    });
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(calendar()!.contains(active())).toBe(true);
      expect(active()).not.toBe(footer);
    }
    await user.tab({ shift: true });
    expect(calendar()!.contains(active())).toBe(true);
  });

  it('the calendar is a modal dialog', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    expect(calendar()).toHaveAttribute('aria-modal', 'true');
  });

  it('Escape closes the calendar only; focus returns to the trigger', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(calendar()).toBeNull());
    await waitFor(() => expect(active()).toBe(trigger()));
    expect(modal()).toHaveAttribute('data-state', 'open');
  });

  it('Enter picks the day, closes the calendar and returns focus; the Modal stays', async () => {
    const user = userEvent.setup();
    render(<InModal />);
    await openByKeyboard(user);
    await user.keyboard('{ArrowRight}{Enter}');
    await waitFor(() => expect(calendar()).toBeNull());
    await waitFor(() => expect(active()).toBe(trigger()));
    expect(trigger()).toHaveTextContent('11');
    expect(modal()).toHaveAttribute('data-state', 'open');
  });
});

describe('inside a Popover', () => {
  it('keys work, and Escape closes the calendar but not the Popover', async () => {
    const user = userEvent.setup();
    render(<InPopover />);
    await openByKeyboard(user);
    expect(active()).toHaveAttribute('data-day', '2027-12-10');
    await user.keyboard('{ArrowLeft}');
    expect(active()).toHaveAttribute('data-day', '2027-12-09');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(calendar()).toBeNull());
    await waitFor(() => expect(active()).toBe(trigger()));
    expect(
      screen.getByRole('dialog', { name: '만료일 변경' })
    ).toBeInTheDocument();
  });
});

describe('opened together with its host (defaultIsOpen)', () => {
  it('inside a Modal: focus is on the day and Escape closes only the calendar', async () => {
    const user = userEvent.setup();
    render(<InModal defaultIsOpen />);
    await waitFor(() => expect(calendar()).not.toBeNull());
    await waitFor(() =>
      expect(active()).toHaveAttribute('data-day', '2027-12-10')
    );
    expect(modal()!.closest('[aria-hidden="true"]')).toBeNull();
    expect(calendar()!.closest('[aria-hidden="true"]')).toBeNull();
    await user.keyboard('{ArrowRight}');
    expect(active()).toHaveAttribute('data-day', '2027-12-11');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(calendar()).toBeNull());
    expect(modal()).toHaveAttribute('data-state', 'open');
  });

  it('inside a Popover: Escape closes the calendar first, then the Popover', async () => {
    const user = userEvent.setup();
    render(<InPopover defaultIsOpen />);
    await waitFor(() => expect(calendar()).not.toBeNull());
    await waitFor(() =>
      expect(active()).toHaveAttribute('data-day', '2027-12-10')
    );
    await user.keyboard('{Escape}');
    await waitFor(() => expect(calendar()).toBeNull());
    expect(
      screen.getByRole('dialog', { name: '만료일 변경' })
    ).toBeInTheDocument();
  });
});
