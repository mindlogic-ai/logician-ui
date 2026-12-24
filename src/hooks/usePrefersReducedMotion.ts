'use client';

import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

const read = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches;

/**
 * Whether the OS asks for reduced motion — the JS half of the `_motionReduce`
 * condition, for components that have to *branch* (skip a timer, snap a
 * count) rather than only restyle.
 *
 * Not `useBreakpointValue({ base: false, _motionReduce: true })`: that hook
 * only matches breakpoint keys (`sm`, `md`…), drops `_motionReduce` and always
 * returns `base`, so it never reports reduced motion at all.
 *
 * Read synchronously on the client so the first render already knows, `false`
 * on the server, and kept live if the setting changes while the page is open.
 */
export const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(read);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(QUERY);
    const update = () => setReduced(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  return reduced;
};
