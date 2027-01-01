import { ForwardedRef, forwardRef, useState } from 'react';
import { Box, Float } from '@chakra-ui/react';

import { CountBadge } from '../CountBadge';
import { isCountBadgeEmpty } from '../CountBadge/CountBadge.styles';
import { badgePop } from './CornerBadge.styles';
import { CornerBadgeProps } from './CornerBadge.types';

// On a circle, 14% moves the corner onto the circle's edge (MUI Badge uses the
// same value). On a box, a dot sits just inside the corner and a number is
// centred on it.
const floatOffset = (
  overlap: CornerBadgeProps['overlap'],
  dot: CornerBadgeProps['dot']
) => {
  if (overlap === 'circular') return '14%';
  return dot ? '0.5' : '0';
};

type Visibility = 'loading' | 'hidden' | 'shown';

/**
 * Whether the badge on screen arrived while the reader was looking: it went
 * from hidden to shown after mount. A badge that is there on mount, or that
 * was only waiting for its data, did not arrive.
 */
const useHasArrived = (visibility: Visibility) => {
  const [previous, setPrevious] = useState(visibility);
  const [hasArrived, setHasArrived] = useState(false);

  // Adjusted during render, so the badge's first frame already has the pop.
  if (visibility !== previous) {
    setPrevious(visibility);
    setHasArrived(previous === 'hidden' && visibility === 'shown');
  }
  return [hasArrived, () => setHasArrived(false)] as const;
};

/**
 * CornerBadge — a CountBadge on the top-end corner of the icon or avatar
 * it wraps (an icon-only button, an account avatar). Next to text, use
 * `CountBadge` on its own.
 *
 * The wrapper and the float are `<span>`s, so the whole thing is valid inside
 * a `<button>`. When the badge renders nothing (a 0 count, `invisible`), only
 * the icon shows.
 *
 * The badge has no ring on any host: its fill alone sets it apart, the same
 * on an icon, an IconButton in every state and an avatar.
 *
 * The badge pops out of the icon when it goes from hidden to shown. A count
 * that only changes, and a badge there on mount, do not move.
 *
 * @example
 * ```tsx
 * <IconButton aria-label={`알림, 읽지 않음 ${n}개`} variant="ghost">
 *   <CornerBadge count={n} size="sm">
 *     <BellIcon />
 *   </CornerBadge>
 * </IconButton>
 * <CornerBadge dot overlap="circular" invisible={!hasUnread}>
 *   <Avatar name={name} size="sm" aria-hidden />
 * </CornerBadge>
 * ```
 */
export const CornerBadge = forwardRef(
  (
    {
      children,
      invisible = false,
      isLoading = false,
      overlap = 'rectangular',
      ...badgeProps
    }: CornerBadgeProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => {
    const isHidden = invisible || isCountBadgeEmpty(badgeProps);
    const visibility = isHidden ? 'hidden' : 'shown';
    const [hasArrived, settle] = useHasArrived(
      isLoading ? 'loading' : visibility
    );

    return (
      <Box as="span" position="relative" display="inline-flex">
        {children}
        {!invisible && !isLoading && (
          <Float
            as="span"
            placement="top-end"
            offset={floatOffset(overlap, badgeProps.dot)}
            pointerEvents="none"
            // CountBadge renders nothing at 0, so the float is left empty
            _empty={{ display: 'none' }}
          >
            <CountBadge
              {...(hasArrived && badgePop)}
              {...badgeProps}
              // A finished animation left in place plays again when the app
              // hides the badge with `display: none` and shows it again.
              onAnimationEnd={(event) => {
                settle();
                badgeProps.onAnimationEnd?.(event);
              }}
              ref={ref}
            />
          </Float>
        )}
      </Box>
    );
  }
);

CornerBadge.displayName = 'CornerBadge';
