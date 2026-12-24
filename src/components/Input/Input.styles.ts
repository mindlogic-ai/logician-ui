import type { SystemStyleObject } from '@chakra-ui/react';

/**
 * The × while the field is empty: still in the layout, so the text does not
 * reflow when the first character is typed and the button appears, but
 * invisible and out of the tab order.
 */
export const clearButtonHidden: SystemStyleObject = {
  visibility: 'hidden',
};
