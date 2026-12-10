import type { ReactNode } from 'react';

import type { CountBadgeProps } from '../CountBadge';

/**
 * Props for `CornerBadge`. Style props (`m`, `mt`, `display`, …) go to the
 * `CountBadge`, not the wrapper; to space the icon and badge together, put
 * them on an outer `Box`.
 */
export type CornerBadgeProps = CountBadgeProps & {
  /**
   * The icon or avatar the badge sits on. The badge floats at its top-end
   * corner, so the app does not place it by hand. The wrapper is a `<span>`,
   * so it is valid inside a `<button>`.
   */
  children: ReactNode;
  /**
   * Colour of a 2px ring drawn OUTSIDE the badge (`outline`), so the badge
   * keeps its full size. Pass the colour behind the badge (`bg.canvas`,
   * `bg.panel`) to cut it out of the icon or avatar underneath. Not passed on
   * a host whose background changes on hover or press (an IconButton, a ghost
   * `Button`, a drawer row): the host fills with another colour
   * (`primary.wash` on the buttons), so a fixed ring would show as a border
   * around the badge.
   */
  ringColor?: string;
  /**
   * The shape of `children`. `rectangular` (default) puts the badge on the
   * corner of the box. `circular` moves it in by 14% so it lands on the edge
   * of a round host such as an `Avatar`. Use `circular` only on square round
   * hosts (Avatar): the 14% is applied to the width and the height separately,
   * so on a host that is not square the badge moves in unevenly (on a 200×32
   * box, 28px in from the side but 4.5px down from the top).
   * @default 'rectangular'
   */
  overlap?: 'rectangular' | 'circular';
  /**
   * Hide the badge but keep `children`. Use it for a dot with no count; a
   * numeric badge already hides at 0.
   */
  invisible?: boolean;
};
