import type { ReactNode } from 'react';
import type { HTMLChakraProps } from '@chakra-ui/react';

export interface SuccessMarkProps extends Omit<
  HTMLChakraProps<'span'>,
  'scale' | 'translate'
> {
  /**
   * Shows the mark. Each change from `false` to `true` plays it again, so a
   * second save confirms a second time. It hides itself after `hideAfterMs`;
   * set `show` back to `false` (for example in `onHide`) to be able to show it
   * again.
   */
  show: boolean;
  /**
   * What happened, in words: "저장됨", "복사됨". Shown beside the mark and
   * announced to screen readers through a polite live region.
   */
  label: ReactNode;
  /**
   * How long the mark stays before it fades out, in ms. Defaults to 2000.
   * `null` keeps it until `show` turns `false`.
   */
  hideAfterMs?: number | null;
  /** Fires once the mark has finished fading out. */
  onHide?: () => void;
}
