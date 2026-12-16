import { useState } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SupportedLanguage } from '@/components/MonthPicker/constants';
import { LanguageContext } from '@/hooks/useLanguage';
import { useLayoutForFocusTrap } from '@/test-support/layout';

import { system } from '../../theme';
import { SingleDatePicker } from '.';
import type { SingleDatePickerProps } from './DatePicker.types';

/**
 * The calendar itself, on the real `SingleDatePicker` (no native-input mock):
 * keyboard containment and movement (WAI-ARIA APG date picker dialog), the
 * localized names and states, and which month it opens on.
 */

const TODAY = new Date(2026, 10, 15, 14, 30); // Sun 15 Nov 2026, afternoon

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});
afterEach(() => {
  vi.useRealTimers();
});
useLayoutForFocusTrap();

const Providers = ({
  language,
  children,
}: {
  language: SupportedLanguage;
  children: React.ReactNode;
}) => (
  <ChakraProvider value={system}>
    <LanguageContext.Provider value={{ language }}>
      {children}
    </LanguageContext.Provider>
  </ChakraProvider>
);

type Props = Partial<SingleDatePickerProps>;

/** A controlled picker, with a button before and after it on the page. */
const Harness = ({
  initial,
  onPick,
  ...props
}: Props & { initial?: Date; onPick?: (d: Date) => void }) => {
  const [date, setDate] = useState<Date | undefined>(initial);
  return (
    <>
      <button type="button">before</button>
      <SingleDatePicker
        placeholder="만료일"
        {...props}
        date={'date' in props ? props.date : date}
        onDateChange={(d) => {
          setDate(d);
          onPick?.(d);
        }}
      />
      <button type="button">after</button>
    </>
  );
};

const setup = (
  props: Props & { initial?: Date; onPick?: (d: Date) => void } = {},
  language: SupportedLanguage = 'ko'
) => {
  const user = userEvent.setup();
  const utils = render(
    <Providers language={language}>
      <Harness {...props} />
    </Providers>
  );
  const rerender = (
    next: Props & { initial?: Date; onPick?: (d: Date) => void }
  ) =>
    utils.rerender(
      <Providers language={language}>
        <Harness {...next} />
      </Providers>
    );
  return { ...utils, user, rerender };
};

const trigger = () =>
  screen.getByRole('button', { name: /만료일|Expiry|有効期限/ });

const openCalendar = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(trigger());
  const dialog = await screen.findByRole('dialog');
  // The popover moves focus in on the next frame.
  await waitFor(() =>
    expect(dialog.contains(document.activeElement)).toBe(true)
  );
  return dialog;
};

const grid = () => screen.getByRole('grid');
const focusedCell = () => document.activeElement as HTMLElement;

describe('opening', () => {
  it('opens on the picked date, focused, in a named grid', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 29) });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2026년 11월');
    expect(focusedCell()).toHaveAttribute('role', 'gridcell');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 29일 일요일');
    expect(focusedCell()).toHaveAttribute('tabindex', '0');
    // Exactly one day is in the tab order.
    expect(
      within(grid())
        .getAllByRole('gridcell')
        .filter((c) => c.tabIndex === 0)
    ).toHaveLength(1);
  });

  it('opens on today when nothing is picked and minDate has passed', async () => {
    const { user } = setup({ minDate: new Date(2026, 0, 1) });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2026년 11월');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 15일 일요일');
  });

  it('opens on minDate when nothing is picked and minDate is ahead', async () => {
    const { user } = setup({ minDate: new Date(2027, 1, 10) });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2027년 2월');
    expect(focusedCell()).toHaveAccessibleName('2027년 2월 10일 수요일');
  });
});

describe('arrow keys stay in the grid', () => {
  it('↑ on the first week moves to the previous month, never to page buttons', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 3) });
    const dialog = await openCalendar(user);
    await user.keyboard('{ArrowUp}');
    expect(focusedCell()).toHaveAccessibleName('2026년 10월 27일 화요일');
    expect(grid()).toHaveAccessibleName('2026년 10월');
    for (const key of [
      '{ArrowUp}',
      '{ArrowUp}',
      '{ArrowUp}',
      '{ArrowUp}',
      '{ArrowUp}',
    ]) {
      await user.keyboard(key);
      expect(dialog.contains(document.activeElement)).toBe(true);
      expect(focusedCell()).toHaveAttribute('role', 'gridcell');
    }
    expect(focusedCell()).toHaveAccessibleName('2026년 9월 22일 화요일');
  });

  it('←/→ move a day and ↓ a week, crossing the month edge', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 30) });
    await openCalendar(user);
    await user.keyboard('{ArrowRight}');
    expect(focusedCell()).toHaveAccessibleName('2026년 12월 1일 화요일');
    expect(grid()).toHaveAccessibleName('2026년 12월');
    await user.keyboard('{ArrowLeft}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 30일 월요일');
    expect(grid()).toHaveAccessibleName('2026년 11월');
    await user.keyboard('{ArrowDown}');
    expect(focusedCell()).toHaveAccessibleName('2026년 12월 7일 월요일');
  });

  it('Home/End go to the start and end of the week', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 18) });
    await openCalendar(user);
    await user.keyboard('{Home}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 15일 일요일');
    await user.keyboard('{End}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 21일 토요일');
  });

  it('Home/End follow firstDayOfWeek', async () => {
    const { user } = setup({
      initial: new Date(2026, 10, 18),
      configs: { firstDayOfWeek: 1 },
    });
    await openCalendar(user);
    await user.keyboard('{Home}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 16일 월요일');
    await user.keyboard('{End}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 22일 일요일');
  });

  it('PageUp/PageDown change the month, keeping the day (clamped)', async () => {
    const { user } = setup({ initial: new Date(2027, 0, 31) });
    await openCalendar(user);
    await user.keyboard('{PageDown}');
    expect(grid()).toHaveAccessibleName('2027년 2월');
    expect(focusedCell()).toHaveAccessibleName('2027년 2월 28일 일요일');
    await user.keyboard('{PageUp}');
    expect(grid()).toHaveAccessibleName('2027년 1월');
    expect(focusedCell()).toHaveAccessibleName('2027년 1월 28일 목요일');
    await user.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(grid()).toHaveAccessibleName('2026년 1월');
  });

  it('stops at minDate / maxDate instead of leaving the pickable range', async () => {
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      minDate: new Date(2026, 10, 17),
      maxDate: new Date(2026, 10, 24),
    });
    await openCalendar(user);
    await user.keyboard('{ArrowUp}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 17일 화요일');
    await user.keyboard('{PageDown}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 24일 화요일');
    expect(grid()).toHaveAccessibleName('2026년 11월');
  });

  it('Tab cycles inside the dialog (nav buttons and the one tabbable day)', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 18) });
    const dialog = await openCalendar(user);
    const day = focusedCell();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toHaveAccessibleName('이전 해');
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(day);
    for (let i = 0; i < 6; i++) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it('Enter picks the focused day, closes, and returns focus to the trigger', async () => {
    const onPick = vi.fn();
    const { user } = setup({ initial: new Date(2026, 10, 18), onPick });
    await openCalendar(user);
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onPick).toHaveBeenCalledWith(new Date(2026, 10, 19));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });

  it('Escape closes and returns focus to the trigger', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 18) });
    await openCalendar(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });
});

describe('names come from the provider language', () => {
  it.each([
    [
      'ko',
      ['이전 해', '이전 달', '다음 달', '다음 해'],
      '2026년 11월 29일 일요일',
      '2026년 11월',
    ],
    [
      'ja',
      ['前の年', '前の月', '次の月', '次の年'],
      '2026年11月29日日曜日',
      '2026年11月',
    ],
    [
      'en',
      ['Previous year', 'Previous month', 'Next month', 'Next year'],
      'Sunday, November 29, 2026',
      'November 2026',
    ],
  ] as const)('%s', async (language, nav, day, month) => {
    const { user } = setup(
      { initial: new Date(2026, 10, 29), placeholder: 'Expiry' },
      language
    );
    await user.click(screen.getByRole('button', { name: /Expiry/ }));
    const dialog = await screen.findByRole('dialog');
    for (const name of nav) {
      expect(within(dialog).getByRole('button', { name })).toBeInTheDocument();
    }
    expect(
      within(dialog).getByRole('gridcell', { name: day })
    ).toBeInTheDocument();
    expect(within(dialog).getByRole('grid')).toHaveAccessibleName(month);
    // No upstream English left behind.
    expect(dialog.innerHTML).not.toMatch(/Go (back|forward)/);
  });
});

describe('states are announced', () => {
  it('selected, today and disabled days', async () => {
    const onPick = vi.fn();
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      minDate: new Date(2026, 10, 10),
      disabledDates: new Set([new Date(2026, 10, 25).getTime()]),
      onPick,
    });
    const dialog = await openCalendar(user);
    const cell = (name: string) =>
      within(dialog).getByRole('gridcell', { name });
    expect(cell('2026년 11월 20일 금요일')).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(cell('2026년 11월 19일 목요일')).toHaveAttribute(
      'aria-selected',
      'false'
    );
    expect(cell('2026년 11월 15일 일요일')).toHaveAttribute(
      'aria-current',
      'date'
    );
    expect(cell('2026년 11월 20일 금요일')).not.toHaveAttribute('aria-current');
    // Before minDate, and listed in disabledDates.
    expect(cell('2026년 11월 9일 월요일')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(cell('2026년 11월 25일 수요일')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(cell('2026년 11월 10일 화요일')).not.toHaveAttribute(
      'aria-disabled'
    );

    // A disabled day is reachable (so the arrows never skip a row) but can't be picked.
    await user.click(cell('2026년 11월 9일 월요일'));
    expect(onPick).not.toHaveBeenCalled();
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}');
    expect(focusedCell()).toHaveAccessibleName('2026년 11월 25일 수요일');
    await user.keyboard('{Enter}');
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('the dialog is named by the field, then the month shown', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 20) });
    const dialog = await openCalendar(user);
    expect(dialog).toHaveAttribute('role', 'dialog');
    expect(dialog).toHaveAccessibleName('만료일 2026년 11월');
    expect(dialog).toHaveAccessibleDescription(
      '방향키로 날짜를 이동하고 Enter 키로 선택합니다.'
    );
  });

  it('weekday headers show the short name and are named by the long one', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 20) });
    await openCalendar(user);
    const headers = within(grid()).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual([
      '일',
      '월',
      '화',
      '수',
      '목',
      '금',
      '토',
    ]);
    expect(headers[0]).toHaveAccessibleName('일요일');
  });

  it('a day is a gridcell <div> without button-only attributes', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 20) });
    await openCalendar(user);
    const cell = focusedCell();
    expect(cell.tagName).toBe('DIV');
    expect(cell).not.toHaveAttribute('type');
    expect(cell.closest('[role="row"]')?.parentElement).toBe(grid());
  });
});

describe('the month it opens on is derived, not remembered', () => {
  it('after a pick and a minDate/value change, opens on the value', async () => {
    // The end date of a range: pick 20 March, then the start moves to February.
    const { user, rerender } = setup({
      initial: undefined,
      minDate: new Date(2027, 2, 1),
    });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2027년 3월');
    await user.click(
      screen.getByRole('gridcell', { name: '2027년 3월 20일 토요일' })
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    rerender({ date: new Date(2027, 2, 20), minDate: new Date(2027, 1, 5) });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2027년 3월');
    expect(focusedCell()).toHaveAccessibleName('2027년 3월 20일 토요일');
  });

  it("picking an outside day (Jan 1 from December's last row) reopens on January", async () => {
    // Upstream's close-on-pick skipped its view reset, so this reopened on December.
    const onPick = vi.fn();
    const { user } = setup({ initial: new Date(2026, 11, 20), onPick });
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2026년 12월');
    const jan1 = screen.getByRole('gridcell', {
      name: '2027년 1월 1일 금요일',
    });
    expect(jan1).toHaveAttribute('data-outside-month');
    await user.click(jan1);
    expect(onPick).toHaveBeenCalledWith(new Date(2027, 0, 1));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2027년 1월');
    expect(focusedCell()).toHaveAccessibleName('2027년 1월 1일 금요일');
    expect(focusedCell()).toHaveAttribute('aria-selected', 'true');
  });

  it('browsing away and closing does not carry over to the next open', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 20) });
    await openCalendar(user);
    await user.click(screen.getByRole('button', { name: '다음 달' }));
    await user.click(screen.getByRole('button', { name: '다음 달' }));
    expect(grid()).toHaveAccessibleName('2027년 1월');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2026년 11월');
  });

  it('a value set from outside while closed is the month it opens on', async () => {
    const { user, rerender } = setup({ date: new Date(2026, 10, 20) });
    rerender({ date: new Date(2027, 4, 2) });
    await act(async () => {});
    await openCalendar(user);
    expect(grid()).toHaveAccessibleName('2027년 5월');
  });

  it('month nav is disabled past minDate / maxDate', async () => {
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      minDate: new Date(2026, 10, 1),
      maxDate: new Date(2026, 11, 31),
    });
    await openCalendar(user);
    expect(screen.getByRole('button', { name: '이전 달' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '다음 달' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '다음 달' }));
    expect(screen.getByRole('button', { name: '다음 달' })).toBeDisabled();
    expect(grid()).toHaveAccessibleName('2026년 12월');
  });
});

describe('review round 2 (PR #309)', () => {
  it('a <label> on the field names the dialog ahead of the placeholder', async () => {
    const user = userEvent.setup();
    render(
      <Providers language="ko">
        <label htmlFor="expiry">API 키 만료일</label>
        <SingleDatePicker
          id="expiry"
          placeholder="만료일"
          date={new Date(2026, 10, 20)}
          onDateChange={() => {}}
        />
      </Providers>
    );
    await user.click(screen.getByRole('button', { name: /API 키 만료일/ }));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() =>
      expect(dialog).toHaveAccessibleName('API 키 만료일 2026년 11월')
    );
    await user.click(screen.getByRole('button', { name: '다음 달' }));
    expect(dialog).toHaveAccessibleName('API 키 만료일 2026년 12월');
  });

  it('popoverRootProps.ids does not unname the dialog', async () => {
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      propsConfigs: {
        popoverCompProps: { popoverRootProps: { ids: { content: 'cal' } } },
      },
    });
    const dialog = await openCalendar(user);
    expect(dialog).toHaveAttribute('id', 'cal');
    expect(dialog).toHaveAccessibleName('만료일 2026년 11월');
    expect(dialog).toHaveAccessibleDescription(
      '방향키로 날짜를 이동하고 Enter 키로 선택합니다.'
    );
  });

  it('a month button keeps focus, and hands it to a day at the bound', async () => {
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      maxDate: new Date(2027, 0, 31),
    });
    await openCalendar(user);
    const next = screen.getByRole('button', { name: '다음 달' });
    next.focus();
    await user.keyboard('{Enter}');
    expect(grid()).toHaveAccessibleName('2026년 12월');
    expect(document.activeElement).toBe(next);
    await user.keyboard('{Enter}');
    expect(grid()).toHaveAccessibleName('2027년 1월');
    expect(next).toBeDisabled();
    await waitFor(() =>
      expect(focusedCell()).toHaveAccessibleName('2027년 1월 20일 수요일')
    );
  });

  it('a value changed from outside while open shows its month', async () => {
    const { user, rerender } = setup({
      date: new Date(2026, 10, 20),
      closeOnSelect: false,
    });
    await openCalendar(user);
    rerender({ date: new Date(2027, 4, 2), closeOnSelect: false });
    await waitFor(() => expect(grid()).toHaveAccessibleName('2027년 5월'));
    expect(
      screen.getByRole('gridcell', { name: '2027년 5월 2일 일요일' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  it('arrows start from a clicked neighbouring-month day', async () => {
    const { user } = setup({
      initial: new Date(2026, 11, 20),
      closeOnSelect: false,
    });
    await openCalendar(user);
    await user.click(
      screen.getByRole('gridcell', { name: '2027년 1월 1일 금요일' })
    );
    await user.keyboard('{ArrowRight}');
    expect(focusedCell()).toHaveAccessibleName('2027년 1월 2일 토요일');
  });

  it('disabled / loading in dayOfMonthBtnProps disable the day', async () => {
    const onPick = vi.fn();
    const { user } = setup({
      initial: new Date(2026, 10, 20),
      propsConfigs: {
        dayOfMonthBtnProps: { todayBtnProps: { disabled: true } },
      },
      onPick,
    });
    await openCalendar(user);
    const today = screen.getByRole('gridcell', {
      name: '2026년 11월 15일 일요일',
    });
    expect(today).toHaveAttribute('aria-disabled', 'true');
    expect(today).not.toHaveAttribute('disabled');
    await user.click(today);
    today.focus();
    await user.keyboard('{Enter}');
    expect(onPick).not.toHaveBeenCalled();
  });

  it('days get a 44px touch area on coarse pointers, in 44px tracks', async () => {
    const { user } = setup({ initial: new Date(2026, 10, 20) });
    await openCalendar(user);
    const rules: CSSRule[] = [];
    const walk = (list: CSSRuleList) => {
      for (const rule of Array.from(list)) {
        rules.push(rule);
        if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
    const coarse = rules.filter(
      (r): r is CSSMediaRule =>
        r instanceof CSSMediaRule && r.conditionText.includes('pointer: coarse')
    );
    const inCoarse = (el: Element, test: (r: CSSStyleRule) => boolean) =>
      coarse.some((m) =>
        Array.from(m.cssRules).some(
          (r) =>
            r instanceof CSSStyleRule &&
            Array.from(el.classList).some((c) =>
              r.selectorText.includes(`.${c}`)
            ) &&
            test(r)
        )
      );
    const row = focusedCell().closest('[role="row"]') as HTMLElement;
    expect(
      inCoarse(row, (r) =>
        r.style
          .getPropertyValue('grid-template-columns')
          .includes('minmax(44px, 1fr)')
      )
    ).toBe(true);
    expect(
      inCoarse(
        focusedCell(),
        (r) =>
          r.selectorText.includes('::before') &&
          r.style.getPropertyValue('position') === 'absolute'
      )
    ).toBe(true);
  });
});
