import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { ShimmerText } from './ShimmerText';

describe('ShimmerText', () => {
  it('is a single span carrying the text, sweeping while active', () => {
    render(
      <ChakraProvider value={system}>
        <ShimmerText>웹 검색 중</ShimmerText>
      </ChakraProvider>
    );
    const el = screen.getByText('웹 검색 중');
    expect(el.tagName).toBe('SPAN');
    expect(getComputedStyle(el).animationName).toBe('shimmer-sweep');
  });

  it('is plain text when inactive', () => {
    render(
      <ChakraProvider value={system}>
        <ShimmerText active={false}>검색 완료</ShimmerText>
      </ChakraProvider>
    );
    expect(
      getComputedStyle(screen.getByText('검색 완료')).animationName
    ).toBeFalsy();
  });
});
