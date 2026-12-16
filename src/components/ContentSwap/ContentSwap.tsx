import { ForwardedRef, forwardRef, useEffect, useState } from 'react';
import { Box } from '@chakra-ui/react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { MOTION_DURATION_MS } from '@/theme/motion';
import { mergeCss } from '@/utils/mergeCss';

import { contentIn, fallbackOut } from './ContentSwap.styles';
import { ContentSwapProps } from './ContentSwap.types';

type Phase = 'fallback' | 'leaving' | 'entering' | 'settled';

/**
 * Hands over from a loading placeholder to the content it stood in for: the
 * placeholder fades out on the short clock, then the content comes in on
 * `motion.base`, sharpening from a 3px blur.
 *
 * **It does not own a skeleton.** Pass your own as `fallback` — FactChat's
 * `Skeleton` stays in the app, and this only times the handover.
 *
 * **No motion when there was no wait.** Content that is already there on mount
 * (`loading={false}` from the first render — a cached query) renders plain. A
 * transition there would announce a load that never happened.
 *
 * ## One box, the children are yours
 *
 * The same two rules `SwapTransition` keeps, for the same reasons: it renders
 * **one** `div` and every prop you pass lands on it, so a container told to
 * fill still fills; and it renders `children` directly, so content that
 * re-renders mid-swap still reaches the screen. The two halves run in series
 * in that one box — the placeholder leaves, then the content arrives — rather
 * than overlapping, which would need a second layer stacked over the first.
 *
 * While loading the box carries `aria-busy`, so assistive tech knows the region
 * is still filling.
 *
 * **Blur budget:** wrap the whole list or panel, never each row.
 *
 * ```tsx
 * <ContentSwap loading={sessions.isLoading} fallback={<SessionListSkeleton />}>
 *   <SessionList sessions={sessions.data} />
 * </ContentSwap>
 * ```
 */
export const ContentSwap = forwardRef(
  (
    { loading, fallback, children, css, ...rest }: ContentSwapProps,
    ref?: ForwardedRef<HTMLDivElement>
  ) => {
    // The same media query as the `_motionReduce` condition — see
    // `usePrefersReducedMotion`.
    const reduced = usePrefersReducedMotion();
    const [phase, setPhase] = useState<Phase>(loading ? 'fallback' : 'settled');

    // Derived during render so the exit starts in the same commit `loading`
    // turned off, with no frame of content painted before it.
    if (loading && phase !== 'fallback') setPhase('fallback');
    if (!loading && phase === 'fallback') {
      // Under reduced motion there is no exit to wait for.
      setPhase(reduced ? 'settled' : 'leaving');
    }

    useEffect(() => {
      if (phase === 'leaving') {
        const timer = setTimeout(
          () => setPhase('entering'),
          MOTION_DURATION_MS.fast
        );
        return () => clearTimeout(timer);
      }
      // Back to `settled` once the entrance has played, so the wrapper sheds
      // the animation's filled `scale` / `translate`: left on, they would make
      // it a containing block for `position: fixed` descendants, and a loaded
      // panel would lay out differently from one that was cached.
      if (phase === 'entering') {
        const timer = setTimeout(
          () => setPhase('settled'),
          MOTION_DURATION_MS.base
        );
        return () => clearTimeout(timer);
      }
      return undefined;
    }, [phase]);

    const showingFallback = phase === 'fallback' || phase === 'leaving';

    return (
      <Box
        ref={ref}
        aria-busy={loading || undefined}
        {...rest}
        css={mergeCss(
          phase === 'leaving'
            ? fallbackOut
            : phase === 'entering'
              ? contentIn
              : undefined,
          css
        )}
      >
        {showingFallback ? fallback : children}
      </Box>
    );
  }
);

ContentSwap.displayName = 'ContentSwap';
