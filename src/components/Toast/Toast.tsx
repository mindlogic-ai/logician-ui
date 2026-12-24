import { Flex, Stack, Toast as ChakraToast } from '@chakra-ui/react';

import { touchHitArea } from '@/utils/touchHitArea';

import { cssList } from '../Button/Button.styles';
import { actionStyles, closeButtonStyles, toastMotion } from './Toast.styles';
import { ToastProps } from './Toast.types';
import { ToastIcon } from './ToastIcon/ToastIcon';

/**
 * Toast component using Chakra UI v3 composition pattern
 *
 * Uses Toast.Root, Toast.Title, Toast.Description, Toast.ActionTrigger and
 * Toast.CloseTrigger for better composition and customization.
 *
 * `action` renders under the description as a text action in the status
 * color, aligned with the text column. Don't put a `<Button>` in
 * `description` — use `action`.
 */
export const Toast = ({
  title,
  description,
  status = 'neutral',
  onClose,
  action,
  css,
  ...rest
}: ToastProps) => (
  <ChakraToast.Root
    width={{ md: 'sm' }}
    borderWidth="1px"
    borderRadius="md"
    boxShadow="lg"
    pointerEvents="auto"
    {...rest}
    // Enter on `motion.base`, exit in half — see `toastMotion`. Composed, so a
    // caller's own `css` (e.g. `useToast({ styles: { css } })`) adds to the
    // motion instead of replacing it, and only wins where it says so.
    css={cssList(toastMotion, css)}
  >
    <Flex align="center" gap={2}>
      {/* Custom icon based on status */}
      <ToastIcon status={status} />
      <Stack gap={1} flex={1} maxWidth="100%">
        {title && (
          <ChakraToast.Title fontWeight="bold" fontSize="h5">
            {title}
          </ChakraToast.Title>
        )}
        {description && (
          // Chakra's toast recipe fades the description to opacity 0.8. It is
          // the only text in most toasts, so the fade dimmed every status and
          // took the registered fg/bg pairs below their tested contrast.
          <ChakraToast.Description
            color="inherit"
            fontWeight="semibold"
            opacity={1}
          >
            {description}
          </ChakraToast.Description>
        )}
        {action && (
          <ChakraToast.ActionTrigger
            onClick={action.onClick}
            {...(actionStyles[status] as any)}
          >
            {action.label}
          </ChakraToast.ActionTrigger>
        )}
      </Stack>
    </Flex>
    <ChakraToast.CloseTrigger
      onClick={onClose}
      cursor="pointer"
      {...(closeButtonStyles[status] as any)}
      // 44px target on touch screens; the × keeps its drawn size.
      css={touchHitArea}
    />
  </ChakraToast.Root>
);
