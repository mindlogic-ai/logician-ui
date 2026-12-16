import type { BoxProps, SystemStyleObject } from '@chakra-ui/react';

import type { CountBadgeSize } from './CountBadge.types';

/**
 * Shared look: the `count.*` pair (coral-red fill, white number), a pill whose
 * min-width equals its height so a single digit is a circle, and tabular
 * figures so the width does not jitter as the number changes.
 */
export const countBadgeBaseStyles: BoxProps = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  bgColor: 'count.bg',
  color: 'count.fg',
  borderRadius: 'full',
  fontWeight: 'bold',
  lineHeight: '1',
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
};

/**
 * The number's own box, trimmed to the digits: cap height above, the
 * alphabetic baseline below. The badge's flex then centres the digits, not
 * the font's ascent and descent. Browsers round those to whole pixels, so
 * without the trim a 10px Wanted Sans figure sat 0.5px low in `sm` and 0.5px
 * high in `md`. It has to be a block child: `text-box` does not trim a flex
 * container's own text. Browsers without `text-box` lay it out as before.
 */
export const countBadgeTextStyles: SystemStyleObject = {
  display: 'block',
  textBox: 'trim-both cap alphabetic',
};

export const countBadgeSizeStyles: Record<CountBadgeSize, BoxProps> = {
  sm: { h: '16px', minW: '16px', px: '4px', fontSize: '10px' },
  md: { h: '18px', minW: '18px', px: '4px', fontSize: '11px' },
  lg: { h: '22px', minW: '22px', px: '6px', fontSize: '12px' },
};

export const countBadgeDotSizes: Record<CountBadgeSize, string> = {
  sm: '6px',
  md: '8px',
  lg: '10px',
};

/** `120, 99 → "99+"`; negative / non-finite → `"0"`. */
export const formatCount = (count: number, max: number): string => {
  const safe = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  return safe > max ? `${max}+` : String(safe);
};
