import { ForwardedRef, forwardRef, useEffect, useState } from 'react';
import { Box } from '@chakra-ui/react';

import { mergeCss } from '@/utils/mergeCss';

import {
  activityIdle,
  activityRunning,
  activityStatic,
} from './ActivityBorder.styles';
import { ActivityBorderProps } from './ActivityBorder.types';

/** The custom property the ring's conic gradient turns. */
const ANGLE = '--activity-angle';

let registered: boolean | undefined;

/**
 * Registers `--activity-angle` as an `<angle>` so it can be animated —
 * the JS form of `@property`, which also answers whether it is supported.
 * Idempotent: registering twice throws, and a second copy of the library on the
 * page counts as already done.
 */
const registerAngle = (): boolean => {
  if (registered !== undefined) return registered;
  if (typeof CSS === 'undefined' || typeof CSS.registerProperty !== 'function')
    return (registered = false);
  try {
    CSS.registerProperty({
      name: ANGLE,
      syntax: '<angle>',
      inherits: false,
      initialValue: '0deg',
    });
  } catch {
    // Already registered — by an earlier mount or another copy of this file.
  }
  return (registered = true);
};

/**
 * A border with an arc of light travelling around it while something is
 * running — a Super Agent task card while the agent works.
 *
 * **One surface per screen.** This is the loudest motion in the library on
 * purpose: it is meant to be found from across the screen, or on returning to
 * a tab. Two of them compete for that, and one per list row is noise. Use it
 * for the single long-running thing the reader is waiting on; everything else
 * in progress gets a `Spinner` or `ShimmerText`.
 *
 * When `active` turns `false` the border becomes an ordinary static one; show
 * the outcome (done, failed) in the content, which the border does not try to
 * say. Under reduced motion, and in browsers without `@property`, a running
 * border is a static ring in the secondary colour.
 *
 * The ring is a masked `::before`, so `children` sit directly in this box with
 * no inner wrapper, and the surface keeps whatever background you give it.
 *
 * ```tsx
 * <ActivityBorder active={task.running} radius="xl" p={4} bg="bg.surface">
 *   <TaskSummary task={task} />
 * </ActivityBorder>
 * ```
 */
export const ActivityBorder = forwardRef(
  (
    { active, radius = 'xl', css, children, ...rest }: ActivityBorderProps,
    ref?: ForwardedRef<HTMLDivElement>
  ) => {
    // `false` on the server and on the first client render, so both agree;
    // the effect upgrades to the animated ring once registration has run.
    const [canAnimate, setCanAnimate] = useState(false);
    useEffect(() => {
      setCanAnimate(registerAngle());
    }, []);

    const ringStyle = !active
      ? activityIdle
      : canAnimate
        ? activityRunning
        : activityStatic;

    return (
      <Box
        ref={ref}
        borderRadius={radius}
        data-active={active || undefined}
        {...rest}
        css={mergeCss(ringStyle, css)}
      >
        {children}
      </Box>
    );
  }
);

ActivityBorder.displayName = 'ActivityBorder';
