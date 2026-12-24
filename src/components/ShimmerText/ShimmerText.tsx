import { ForwardedRef, forwardRef } from 'react';
import { chakra } from '@chakra-ui/react';

import { mergeCss } from '@/utils/mergeCss';

import { shimmerStill, shimmerSweep } from './ShimmerText.styles';
import { ShimmerTextProps } from './ShimmerText.types';

/**
 * A line of status text with a highlight sweeping across it, for as long as
 * the work it names is still running — "웹 검색 중", "문서 읽는 중".
 *
 * CSS only: the glyphs are clipped to an animated background, so there is no
 * timer, no extra node and no re-render per frame. `active={false}` (or
 * reduced motion) renders the same text, plain, in the same colour.
 *
 * **Renders a single `<span>` and wraps nothing** — like `CountUp`, it *is* the
 * text element, so it drops into a sentence or a status row as-is.
 *
 * **Blur and shimmer budget: one element at a time.** A shimmer says "this one
 * is working"; two on a screen compete for that, and one per list row turns a
 * status into texture. Put it on the single line that is in progress.
 *
 * ```tsx
 * <ShimmerText active={step.running}>{step.label}</ShimmerText>
 * ```
 */
export const ShimmerText = forwardRef(
  (
    { active = true, css, children, ...rest }: ShimmerTextProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => (
    <chakra.span
      ref={ref}
      {...rest}
      css={mergeCss(active ? shimmerSweep : shimmerStill, css)}
    >
      {children}
    </chakra.span>
  )
);

ShimmerText.displayName = 'ShimmerText';
