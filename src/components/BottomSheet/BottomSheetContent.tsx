import React, { forwardRef, useCallback, useState } from 'react';

import { ScaledContext } from '../ScaledContext';
import type { BottomSheetContentProps } from './BottomSheet.types';
import {
  StyledContent,
  StyledGrabber,
  StyledGrabberIndicator,
  StyledPositioner,
} from './BottomSheetContext';
import { useSheetSpring } from './useSheetSpring';

/**
 * The sheet surface: Ark's positioner, the content panel and, by default, the
 * drag handle. Style props land on the panel.
 *
 * The panel is capped at 85% of the dynamic viewport height; put long content
 * in `BottomSheetBody`, which is the part that scrolls.
 */
export const BottomSheetContent = forwardRef<
  HTMLDivElement,
  BottomSheetContentProps
>(({ showGrabber = true, children, ...rest }, ref) => {
  // State, not a ref: the panel mounts after `open` turns true and leaves after
  // its exit, and the spring has to hear about both.
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      setPanel(node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  const isSprung = useSheetSpring(panel, rest.draggable !== false);

  return (
    <StyledPositioner>
      <StyledContent
        ref={setRefs}
        data-sprung={isSprung || undefined}
        pt={showGrabber ? undefined : 3}
        {...rest}
      >
        {showGrabber && (
          // The handle is a pointer affordance only — the sheet is closed from
          // the keyboard with Escape or BottomSheetCloseButton.
          <StyledGrabber aria-hidden>
            <StyledGrabberIndicator />
          </StyledGrabber>
        )}
        {/* Same base size Modal's content uses, so a list reads identically
            in either surface. */}
        <ScaledContext fontSize="14px" css={{ display: 'contents' }}>
          {children}
        </ScaledContext>
      </StyledContent>
    </StyledPositioner>
  );
});

BottomSheetContent.displayName = 'BottomSheetContent';
