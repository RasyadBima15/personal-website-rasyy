'use client';

import { useEffect, useLayoutEffect } from 'react';

/**
 * Keeps the scroll position right around a loading screen.
 * - When it appears: go to the top. Next.js skips this on short screens, and the browser then keeps
 *   the footer in place while the page grows, which leaves the reader near the bottom.
 * - When the page replaces it: go to the section in the address, which did not exist before.
 */
export function LoadingScroll() {
  // The braces matter: newer browsers return a promise from scrollTo, and React would treat it as a cleanup
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(
    () => () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    },
    [],
  );
  return null;
}
