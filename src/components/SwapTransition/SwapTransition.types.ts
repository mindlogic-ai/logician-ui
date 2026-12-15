import type { BoxProps } from '@chakra-ui/react';

/**
 * `blur` is omitted from the box props because it is this component's own
 * boolean: Chakra's `blur` style prop (a filter radius) would put a permanent
 * filter on the swapping box, which is not something a swap should carry.
 */
export interface SwapTransitionProps extends Omit<
  BoxProps,
  'translate' | 'blur'
> {
  /**
   * Identity of the content on screen. Changing it swaps: the old subtree
   * leaves, the new one enters. Use what genuinely identifies the content — a
   * step index, a record id — never a value that changes on unrelated
   * re-renders, or the content swaps with itself.
   */
  transitionKey: string | number;
  /**
   * Travel in px along `axis`. Positive means the new content enters from the
   * right (`x`) or from below (`y`) — going forward; pass a negative value to
   * run the swap backwards. Defaults to 24.
   */
  distance?: number;
  /**
   * Which way the content travels. `x` (the default) for steps and records;
   * `y` for a line of text replacing another in place, such as a status line
   * moving from "검색 중" to "읽는 중" — pair it with a small `distance` (4).
   */
  axis?: 'x' | 'y';
  /**
   * Blur the content 4px as it leaves and as it arrives, so one line of text
   * reads as *turning into* the next rather than sliding past it. Off by
   * default.
   *
   * **Blur budget: one element at a time.** A blur is a filter pass per frame;
   * use it on a single line or heading, never on a list row or anything
   * rendered per item.
   */
  blur?: boolean;
  /**
   * Animate the first render too. Off by default — a stepper mounting on step 1
   * should already be there, not slide in from nowhere.
   */
  animateInitial?: boolean;
}
