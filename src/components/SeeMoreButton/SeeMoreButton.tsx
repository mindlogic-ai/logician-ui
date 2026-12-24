import React from 'react';

import { Button } from '@/components/Button';
import { ChevronDownIcon } from '@/components/Icon';
import { useTranslate } from '@/hooks/useTranslate';
import { mergeCss } from '@/utils/mergeCss';

import { polymorphic } from '../../types/polymorphic';
import { cssList } from '../Button/Button.styles';
import { seeMoreArrowNudge, seeMoreButtonStyles } from './SeeMoreButton.styles';
import { SeeMoreButtonOwnProps } from './SeeMoreButton.types';

/**
 * A button component that allows users to load or see more items.
 * It displays the current count and the maximum count of items.
 * Rendered with the ghost Button recipe (5.0): same colours and states.
 *
 * @param {object} props - Props for the SeeMoreButton component.
 * @param {number} props.currentCount - The current number of items shown.
 * @param {number} props.maxCount - The maximum number of items available.
 */
const SeeMoreButtonImpl = ({
  currentCount,
  maxCount,
  _disabled: disabledProp,
  css,
  ...rest
}: SeeMoreButtonOwnProps) => {
  const translate = useTranslate();

  return (
    <Button
      variant="ghost"
      {...seeMoreButtonStyles}
      // Merged so a call site's `_disabled` cannot drop the hairline.
      _disabled={mergeCss(seeMoreButtonStyles._disabled, disabledProp)}
      {...rest}
      // The arrow nudge first, so a call site's own `css` still wins.
      css={cssList(seeMoreArrowNudge, css)}
    >
      {translate('see_more')} ({currentCount}/{maxCount}){' '}
      <ChevronDownIcon color="inherit" />
    </Button>
  );
};

SeeMoreButtonImpl.displayName = 'SeeMoreButton';

/** Type-level polymorphism over the same runtime — see `polymorphic`. */
export const SeeMoreButton =
  polymorphic<SeeMoreButtonOwnProps>(SeeMoreButtonImpl);
