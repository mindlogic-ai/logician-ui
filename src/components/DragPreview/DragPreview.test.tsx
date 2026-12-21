import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { system } from '../../theme';
import { keyframes } from '../../theme/motion';
import { DragPreview } from './DragPreview';
import {
  DRAG_PREVIEW_SCALE,
  dragPlaceholder,
  dragPreview,
} from './DragPreview.styles';

const wrap = (ui: React.ReactNode) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

/**
 * The recipe is two style objects, so most of what can rot is in the objects:
 * these hold the numbers the design laws set and the reduced-motion branch.
 * The render checks prove the objects actually reach the element.
 */
describe('dragPreview', () => {
  it('lifts no further than the hover-scale cap (design law 18)', () => {
    expect(DRAG_PREVIEW_SCALE).toBeLessThanOrEqual(1.02);
    expect(DRAG_PREVIEW_SCALE).toBeGreaterThan(1);
    expect(dragPreview.scale).toBe(String(DRAG_PREVIEW_SCALE));
  });

  it('is a raised surface with a closed hand', () => {
    expect(dragPreview).toMatchObject({
      bg: 'bg.surface',
      boxShadow: 'md',
      borderRadius: 'md',
      cursor: 'grabbing',
    });
  });

  it('scales with `scale`, never a `transform` a drag overlay would replace', () => {
    // dnd-kit positions its overlay with `transform: translate3d()`. A
    // `transform: scale()` here would fight it (or, on the same node, lose).
    expect(dragPreview).not.toHaveProperty('transform');
  });

  it('stays hit-testable, so the closed hand shows', () => {
    // The cursor is read from the element under the pointer, and during a drag
    // that is the copy.
    expect(dragPreview).not.toHaveProperty('pointerEvents');
  });

  it('picks up on the press clock, ease-out', () => {
    expect(dragPreview.animationName).toBe('drag-lift');
    expect(dragPreview.animationDuration).toBe('motion.press');
    expect(dragPreview.animationTimingFunction).toBe('emphasized');
    // The keyframe only says where it starts; the recipe's scale is the end.
    expect(keyframes['drag-lift']).toEqual({ from: { scale: '1' } });
  });

  it('stays raised but does not grow under reduced motion', () => {
    expect(dragPreview._motionReduce).toEqual({
      scale: '1',
      animationName: 'none',
    });
    // The lift itself is information and survives.
    expect(dragPreview._motionReduce).not.toHaveProperty('boxShadow');
  });

  it('keeps an edge in dark mode, where the shadow cannot lift anything', () => {
    expect(dragPreview._dark).toMatchObject({ outlineColor: 'border.default' });
  });
});

describe('dragPlaceholder', () => {
  it('marks the slot without fading its text', () => {
    // Opacity took body text under 4.5:1 and read as disabled.
    expect(dragPlaceholder).not.toHaveProperty('opacity');
    expect(dragPlaceholder).not.toHaveProperty('visibility');
    expect(dragPlaceholder).not.toHaveProperty('color');
  });

  it('uses a fill and a shape, so colour is not the only signal', () => {
    expect(dragPlaceholder).toMatchObject({
      bg: 'bg.muted',
      outline: '1px dashed',
      outlineOffset: '-1px',
    });
  });
});

describe('DragPreview', () => {
  it('renders one element carrying the recipe and its children', () => {
    wrap(<DragPreview data-testid="preview">회의록 요약</DragPreview>);
    const el = screen.getByTestId('preview');

    expect(el).toHaveTextContent('회의록 요약');
    expect(el.tagName).toBe('DIV');
    expect(getComputedStyle(el).borderRadius).not.toBe('');
  });

  it('is hidden from assistive technology by default', () => {
    // The source item stays in the DOM and is the accessible one.
    wrap(<DragPreview data-testid="preview">회의록 요약</DragPreview>);
    expect(screen.getByTestId('preview')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });

  it('lets a call site expose the copy when it is the only description', () => {
    wrap(
      <DragPreview data-testid="preview" aria-hidden={false}>
        x
      </DragPreview>
    );
    expect(screen.getByTestId('preview')).toHaveAttribute(
      'aria-hidden',
      'false'
    );
  });

  it('lets a call site override one property without losing the rest', () => {
    wrap(
      <DragPreview data-testid="preview" css={{ cursor: 'move' }}>
        x
      </DragPreview>
    );
    const style = getComputedStyle(screen.getByTestId('preview'));

    expect(style.cursor).toBe('move');
    expect(style.borderRadius).not.toBe('');
  });

  it('accepts an array `css`, which Chakra allows', () => {
    wrap(
      <DragPreview
        data-testid="preview"
        css={[{ cursor: 'move' }, { borderRadius: '9999px' }]}
      >
        x
      </DragPreview>
    );
    const style = getComputedStyle(screen.getByTestId('preview'));

    expect(style.cursor).toBe('move');
    expect(style.borderRadius).toBe('9999px');
  });

  it('forwards its ref', () => {
    let node: HTMLDivElement | null = null;
    wrap(
      <DragPreview
        ref={(n) => {
          node = n;
        }}
      >
        x
      </DragPreview>
    );
    expect(node).toBeInstanceOf(HTMLDivElement);
  });
});
