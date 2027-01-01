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
  /**
   * The unread state is not known yet. Hides the badge, and the first value
   * after it shows with no motion. Without it, a count that is 0 until a
   * request answers pops on every page load.
   * @default false
   */
  isLoading?: boolean;
};
