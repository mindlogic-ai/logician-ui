import { ForwardedRef, forwardRef, isValidElement } from 'react';
import { mergeProps } from '@ark-ui/react';
import { ark } from '@ark-ui/react/factory';
import {
  chakra,
  Portal,
  Tooltip as ChakraTooltip,
  TooltipTriggerProps,
  useTooltipContext,
  useTooltipStyles,
} from '@chakra-ui/react';

import { mergeCss } from '@/utils/mergeCss';

import { TooltipProps } from './Tooltip.types';

export const Tooltip = forwardRef(
  (
    {
      children,
      content,
      open,
      defaultOpen,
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
    // which would restart its open fill from nothing (a flicker). Disabled
    // is a closed `open`/`defaultOpen`, not zag's `disabled`: that one leaves
    // a controlled or default open in place, with its Escape listener.
    return (
      <ChakraTooltip.Root
        positioning={{ placement }}
        closeOnScroll
        open={disabled ? false : open}
        defaultOpen={disabled ? false : defaultOpen}
        onOpenChange={onOpenChange}
        openDelay={300}
        closeDelay={0}
        {...rest}
      >
        <TooltipTrigger tooltipDisabled={disabled} {...triggerProps}>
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
 * Chakra's `Tooltip.Trigger` (`withContext(Tooltip.Trigger, 'trigger')`),
 * except that while the tooltip is disabled the child gets none of the
 * tooltip's or the caller's trigger props — as when `disabled` rendered the
 * bare child. Those props (`id`, `data-scope`, `data-state`) outrank a
 * wrapped `Popover.Trigger`/`Menu.Trigger`'s own and would hide the trigger
 * from its popover while it is open. Both branches clone the child through
 * the same slot, so it stays mounted.
 */
const TooltipTrigger = ({
  tooltipDisabled,
  value,
  unstyled,
  className,
  css,
  ...props
}: TooltipTriggerProps & { tooltipDisabled?: boolean }) => {
  const tooltip = useTooltipContext();
  const styles = useTooltipStyles();
  const triggerProps = tooltip.getTriggerProps({ value });
  if (tooltipDisabled) {
    // Nothing to clone onto, as before: plain text or several nodes.
    if (!isValidElement(props.children)) return <>{props.children}</>;
    return (
      // Only the pointer leaving: zag remembers a hover until it sees one,
      // and would skip the first hover after re-enabling.
      <TriggerSlot asChild onPointerLeave={triggerProps.onPointerLeave}>
        {props.children}
      </TriggerSlot>
    );
  }
  return (
    <TriggerSlot
      asChild
      // Ark's merge, so the caller's handlers run first, as in Ark's trigger.
      {...mergeProps(triggerProps, props)}
      className={['chakra-tooltip__trigger', className]
        .filter(Boolean)
        .join(' ')}
      css={[unstyled ? undefined : styles.trigger, css]}
    />
  );
};
