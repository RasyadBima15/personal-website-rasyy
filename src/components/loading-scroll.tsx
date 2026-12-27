'use client';

import { useEffect, useLayoutEffect } from 'react';

/**
 * For loading screens. Next.js skips going to the top on short screens, and the browser then keeps
 * the footer in place while the page grows, which leaves the reader near the bottom.
 */
export function ScrollToTop() {
  // The braces matter: newer browsers return a promise from scrollTo, and React would treat it as a cleanup
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return null;
}

/**
 * For the page behind a loading screen. The section in the address does not exist while the loading
 * screen is up, so go there once the page is ready. Does nothing when the browser already scrolled.
 */
export function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id && window.scrollY === 0) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return null;
}
