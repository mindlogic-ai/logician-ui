import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { pinFontSize } from './pinFontSize';

describe('pinFontSize', () => {
  it('leaves an absent size alone', () => {
    expect(pinFontSize(undefined)).toBeUndefined();
  });

  it('repeats a plain size at the md step', () => {
    expect(pinFontSize('20px')).toEqual({ base: '20px', md: '20px' });
  });

  it('fills md from the nearest lower breakpoint the caller set', () => {
    expect(pinFontSize({ base: '1em', lg: '2em' })).toEqual({
      base: '1em',
      md: '1em',
      lg: '2em',
    });
    expect(pinFontSize({ base: '1em', sm: '1.5em' })).toEqual({
      base: '1em',
      sm: '1.5em',
      md: '1.5em',
    });
  });

  it('keeps a caller md and a size set only above md', () => {
    expect(pinFontSize({ base: '1em', md: '3em' })).toEqual({
      base: '1em',
      md: '3em',
    });
    // Nothing at or below md: the text style keeps its own size there.
    expect(pinFontSize({ lg: '2em' })).toEqual({ lg: '2em' });
  });

  it('fills the md slot of an array value', () => {
    expect(pinFontSize(['1em'])).toEqual(['1em', undefined, '1em']);
    expect(pinFontSize(['1em', '2em', '3em'])).toEqual(['1em', '2em', '3em']);
  });

  it('beats the text style at every breakpoint while keeping the rest of it', () => {
    const css = system.css({
      textStyle: 'h1',
      fontSize: pinFontSize('20px'),
    }) as Record<string, unknown>;
    expect(css.fontSize).toBe('20px');
    expect(css['@media screen and (min-width: 48rem)']).toEqual({
      fontSize: '20px',
    });
    expect(css.lineHeight).toBe('1.33');
    expect(css.letterSpacing).toBe('-0.02em');
  });
});
