import { afterEach, beforeEach, vi } from 'vitest';

/**
 * jsdom has no layout: every element reports no client rects and a zero
 * offset size, so Zag's focus trap (`isFocusable` → `isVisible`) treats
 * nothing as focusable and sends initial focus to its fallback instead of the
 * element a component asked for. Give connected, non-`hidden` elements one
 * rect for the tests in the calling file, as a browser would.
 */
export const useLayoutForFocusTrap = () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (
      this: Element
    ) {
      const shown = this.isConnected && !this.closest('[hidden]');
      const rects = shown ? [new DOMRect(0, 0, 1, 1)] : [];
      return Object.assign(rects, {
        item: (i: number) => rects[i] ?? null,
      }) as unknown as DOMRectList;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });
};
