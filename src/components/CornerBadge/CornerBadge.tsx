import { ForwardedRef, forwardRef } from 'react';
import { Box, Float } from '@chakra-ui/react';

import { CountBadge } from '../CountBadge';
import { CornerBadgeProps } from './CornerBadge.types';

/**
 * CornerBadge — a CountBadge on the top-end corner of the icon or avatar
 * it wraps (an icon-only button, an account avatar). Next to text, use
 * `CountBadge` on its own.
 *
 * The wrapper and the float are `<span>`s, so the whole thing is valid inside
 * a `<button>`. When the badge renders nothing (a 0 count, `invisible`), only
 * the icon shows.
 *
 * `ringColor` is not passed on a host whose background changes on hover or
 * press (an IconButton, a ghost `Button`, a drawer row): the host fills with
 * another colour, so a fixed ring would show as a border.
 *
 * @example
 * ```tsx
 * <IconButton aria-label={`알림, 읽지 않음 ${n}개`} variant="ghost">
 *   <CornerBadge count={n} size="sm">
 *     <BellIcon />
 *   </CornerBadge>
 * </IconButton>
 * <CornerBadge
 *   dot
 *   overlap="circular"
 *   invisible={!hasUnread}
 *   ringColor="bg.panel"
 * >
 *   <Avatar name={name} size="sm" aria-hidden />
 * </CornerBadge>
 * ```
 */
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

export const CornerBadge = forwardRef(
  (
    {
      children,
      ringColor,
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
            <CountBadge
              {...badgeProps}
              // outline, not border: a border sits inside the border-box and
              // eats the fill (FactChat's 8px dot kept only 4px of red)
              outline={ringColor ? '2px solid' : undefined}
              outlineColor={ringColor}
              ref={ref}
            />
          </Float>
        )}
      </Box>
    );
  }
);

CornerBadge.displayName = 'CornerBadge';
