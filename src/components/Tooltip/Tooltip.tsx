import { ForwardedRef, forwardRef } from 'react';
import { ark } from '@ark-ui/react/factory';
import {
  chakra,
  mergeProps,
  Portal,
  Tooltip as ChakraTooltip,
  TooltipTriggerProps,
  useTooltipContext,
} from '@chakra-ui/react';

import { mergeCss } from '@/utils/mergeCss';

import { TooltipProps } from './Tooltip.types';

export const Tooltip = forwardRef(
  (
    {
      children,
      content,
      open,
      onOpenChange,
      placement = 'top',
      disabled,
      showArrow = false,
      triggerProps,
      contentProps,
      arrowProps,
      ...rest
    }: TooltipProps,
    ref?: ForwardedRef<HTMLDivElement>
  ) => {
    // A disabled tooltip keeps the same tree, so toggling it — typically
    // with a popover trigger's own open state — never remounts the trigger,
    // which would restart its open fill from nothing (a flicker). Only the
    // content, a sibling, is dropped; zag closes the machine, so the tooltip
    // does not come back by itself when re-enabled.
    return (
      <ChakraTooltip.Root
        positioning={{ placement }}
        closeOnScroll
        open={open}
        onOpenChange={onOpenChange}
        openDelay={300}
        closeDelay={0}
        disabled={disabled}
        {...rest}
      >
        <TooltipTrigger disabled={disabled} {...triggerProps}>
          {children}
        </TooltipTrigger>
        {!disabled && (
          <Portal>
            <ChakraTooltip.Positioner>
              <ChakraTooltip.Content
                ref={ref}
                color="tooltip.fg"
                fontSize="sm"
                px={2}
                py={1}
                borderRadius="md"
                maxW="320px"
                // The one part whose recipe timing was symmetric — 150ms both
                // ways — which is why a tooltip used to feel like it was being
                // peeled off the trigger. It has the shortest dwell of anything
                // here, so the exit being half the enter matters most.
                animationStyle="presence-anchored"
                {...contentProps}
                css={mergeCss(
                  {
                    '--tooltip-bg': 'var(--chakra-colors-tooltip-bg)',
                    // zag sets `data-instant` when the pointer moves from one
                    // open tooltip to the next. It already skips the delay
                    // there; skip the enter/exit too, so sweeping a toolbar
                    // doesn't replay the animation on every button. The extra
                    // `[data-state]` outranks the presence clock's
                    // `:is([data-state=open])`.
                    '&[data-instant][data-state]': { animationDuration: '0ms' },
                  },
                  contentProps?.css
                )}
              >
                {showArrow && (
                  <ChakraTooltip.Arrow {...arrowProps}>
                    <ChakraTooltip.ArrowTip />
                  </ChakraTooltip.Arrow>
                )}
                {content}
              </ChakraTooltip.Content>
            </ChakraTooltip.Positioner>
          </Portal>
        )}
      </ChakraTooltip.Root>
    );
  }
);

Tooltip.displayName = 'Tooltip';

const TriggerSlot = chakra(ark.button, {}, { forwardAsChild: true });

/**
 * Chakra's `Tooltip.Trigger` (`withContext(Tooltip.Trigger, 'trigger')`;
 * its recipe has no trigger styles), minus the tooltip's own props while disabled. Those
 * props (`id`, `data-scope`, `data-state`) outrank a wrapped
 * `Popover.Trigger`/`Menu.Trigger`'s own, so leaving them on would hide the
 * trigger from its popover — focus return, outside-click, `aria-controls` —
 * while it is open. Either way the child is cloned at the same position, so
 * it stays mounted.
 */
const TooltipTrigger = forwardRef<
  HTMLButtonElement,
  TooltipTriggerProps & { disabled?: boolean }
>(({ disabled, value, ...props }, ref) => {
  const tooltip = useTooltipContext();
  return (
    <TriggerSlot
      asChild
      {...(disabled
        ? props
        : mergeProps(tooltip.getTriggerProps({ value }), props))}
      ref={ref}
    />
  );
});

TooltipTrigger.displayName = 'TooltipTrigger';
