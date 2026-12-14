import { ForwardedRef, forwardRef } from 'react';
import { Box, Float } from '@chakra-ui/react';

import { CountBadge } from '../CountBadge';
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
      overlap = 'rectangular',
      ...badgeProps
    }: CornerBadgeProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => {
    return (
      <Box as="span" position="relative" display="inline-flex">
        {children}
        {!invisible && (
          <Float
            as="span"
            placement="top-end"
            offset={floatOffset(overlap, badgeProps.dot)}
            pointerEvents="none"
            // CountBadge renders nothing at 0, so the float is left empty
            _empty={{ display: 'none' }}
          >
            <CountBadge {...badgeProps} ref={ref} />
          </Float>
        )}
      </Box>
    );
  }
);

CornerBadge.displayName = 'CornerBadge';
