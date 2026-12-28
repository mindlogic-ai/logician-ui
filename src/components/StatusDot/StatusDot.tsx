import { ForwardedRef, forwardRef } from 'react';
import { chakra } from '@chakra-ui/react';

import {
  statusDotPulse,
  statusDotSizes,
  statusDotToneColors,
} from './StatusDot.styles';
import { StatusDotProps } from './StatusDot.types';

/**
 * StatusDot — a small dot that shows the state of the thing next to it (live,
 * paused, failed), with an optional label.
 *
 * - With `children`: the dot and the label in a row. The label is what screen
 *   readers get; `hideLabel` hides it on screen only.
 * - Without: the dot alone, `aria-hidden`. Use it only when text next to it
 *   already gives the status, so the status never rests on colour alone.
 *
 * For a filled label use `Badge`; for "something new" or an unread count use
 * `CountBadge`.
 *
 * @example
 * ```tsx
 * <StatusDot tone="success">게시 중</StatusDot>
 * <StatusDot tone="danger" pulse>녹음 중</StatusDot>
 * <StatusDot tone="warning" size="sm" hideLabel>게시하지 않은 변경 있음</StatusDot>
 * ```
 */
export const StatusDot = forwardRef(
  (
    {
      tone,
      size = 'md',
      pulse = false,
      hideLabel = false,
      children,
      ...rest
    }: StatusDotProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => {
    const dotProps = {
      'aria-hidden': true,
      'data-status-dot': tone,
      display: 'inline-block',
      flexShrink: 0,
      boxSize: statusDotSizes[size],
      borderRadius: 'full',
      bgColor: statusDotToneColors[tone],
      ...(pulse && statusDotPulse),
    };

    // `false` and `''` too, so `{failed && '실패'}` leaves no empty label.
    const hasLabel =
      children !== undefined &&
      children !== null &&
      children !== '' &&
      typeof children !== 'boolean';

    if (!hasLabel) return <chakra.span {...dotProps} {...rest} ref={ref} />;

    return (
      <chakra.span
        // Contains the absolutely positioned hidden label, so it cannot
        // stretch a scroll container further up.
        position="relative"
        display="inline-flex"
        alignItems="center"
        gap="6px"
        flexShrink={0}
        {...rest}
        ref={ref}
      >
        <chakra.span {...dotProps} />
        <chakra.span srOnly={hideLabel || undefined}>{children}</chakra.span>
      </chakra.span>
    );
  }
);

StatusDot.displayName = 'StatusDot';
