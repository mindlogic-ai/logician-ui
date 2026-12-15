import { ForwardedRef, forwardRef, useEffect, useRef, useState } from 'react';
import { chakra } from '@chakra-ui/react';

import { MOTION_DURATION_MS } from '@/theme/motion';

import {
  successLabelIn,
  successMarkIn,
  successOut,
} from './SuccessMark.styles';
import { SuccessMarkProps } from './SuccessMark.types';

type Phase = 'idle' | 'shown' | 'leaving';

/**
 * An inline "done" — a check that lands and sharpens, its tick stroked on a
 * beat later, and a short label beside it — that clears itself after two
 * seconds. For a save in a settings form, a copy to the clipboard: places
 * where a toast is too much ceremony for something this small and the
 * confirmation belongs next to the control that was pressed.
 *
 * The label is announced through a polite live region (`role="status"`), which
 * a silent check would not be: the region is always in the DOM, empty while
 * idle, so a screen reader hears the label the moment it is filled
 * (WCAG 4.1.3).
 *
 * ```tsx
 * <Button onClick={save}>저장</Button>
 * <SuccessMark show={saved} label="저장됨" onHide={() => setSaved(false)} />
 * ```
 */
export const SuccessMark = forwardRef(
  (
    { show, label, hideAfterMs = 2000, onHide, ...rest }: SuccessMarkProps,
    ref?: ForwardedRef<HTMLSpanElement>
  ) => {
    const [phase, setPhase] = useState<Phase>(show ? 'shown' : 'idle');
    // Counts shows, so each one remounts the mark and replays it from the top.
    const [play, setPlay] = useState(0);
    const latestOnHide = useRef(onHide);
    latestOnHide.current = onHide;

    // Derived during render so the mark appears in the same commit `show`
    // turned on — no frame of the old state in between.
    const [wasShown, setWasShown] = useState(show);
    if (show !== wasShown) {
      setWasShown(show);
      if (show) {
        setPhase('shown');
        setPlay((p) => p + 1);
      } else if (phase === 'shown') {
        setPhase('leaving');
      }
    }

    useEffect(() => {
      if (phase === 'shown' && hideAfterMs !== null) {
        const timer = setTimeout(() => setPhase('leaving'), hideAfterMs);
        return () => clearTimeout(timer);
      }
      if (phase === 'leaving') {
        const timer = setTimeout(() => {
          setPhase('idle');
          latestOnHide.current?.();
        }, MOTION_DURATION_MS.fast);
        return () => clearTimeout(timer);
      }
      return undefined;
    }, [phase, play, hideAfterMs]);

    return (
      <chakra.span
        ref={ref}
        role="status"
        aria-live="polite"
        display="inline-flex"
        alignItems="center"
        gap="1.5"
        color="success.fg"
        fontWeight="semibold"
        {...rest}
      >
        {phase !== 'idle' && (
          <chakra.span
            key={play}
            display="inline-flex"
            alignItems="center"
            gap="1.5"
            css={phase === 'leaving' ? successOut : undefined}
          >
            <chakra.span display="inline-flex" css={successMarkIn}>
              <svg
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                {/* Chakra's checkmark path, so `checkmarkDraw`'s dash fits it. */}
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </chakra.span>
            <chakra.span css={successLabelIn}>{label}</chakra.span>
          </chakra.span>
        )}
      </chakra.span>
    );
  }
);

SuccessMark.displayName = 'SuccessMark';
