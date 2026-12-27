'use client';

import { useEffect } from 'react';

/**
 * For loading screens. Next.js looks for the section in the address while the loading screen is
 * still up, does not find it, and stays at the top. This scrolls there once the page has replaced it.
 */
export function ScrollToHash() {
  useEffect(
    () => () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    },
    [],
  );
  return null;
}
