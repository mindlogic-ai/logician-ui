import type { SystemStyleObject } from '@chakra-ui/react';

import type { StatusDotSize, StatusDotTone } from './StatusDot.types';

/** Fill per tone. `.solid` is each status family's fill token. */
export const statusDotToneColors: Record<StatusDotTone, string> = {
  success: 'success.solid',
  warning: 'warning.solid',
  danger: 'danger.solid',
  info: 'info.solid',
  neutral: 'fg.subtle',
};

/** In px, so the dot does not scale with the app's root font size. */
export const statusDotSizes: Record<StatusDotSize, string> = {
  sm: '6px',
  md: '8px',
};

/**
 * Chakra's `pulse` keyframe (opacity to 0.5 and back) on the loop scale. It
 * eases because it turns around at each end, unlike a sweep. Under reduced
 * motion the dot rests at full opacity; the label says what is running.
 */
export const statusDotPulse: SystemStyleObject = {
  animationName: 'pulse',
  animationDuration: 'motion.loop.sweep',
  animationTimingFunction: 'ease-in-out',
  animationIterationCount: 'infinite',
  _motionReduce: { animation: 'none' },
};
