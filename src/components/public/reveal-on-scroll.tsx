'use client';

import { useEffect } from 'react';

// Fades in every [data-reveal] element the first time it scrolls into view.
// Elements are only hidden from here, so content stays visible without JavaScript.
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Drop the animation afterwards so it does not override the cards' hover effects
    const cleanUp = (event: AnimationEvent) => {
      const el = event.currentTarget as HTMLElement;
      if (event.target !== el) return;
      el.classList.remove('hero-in-up');
      el.style.animationDelay = '';
      el.removeEventListener('animationend', cleanUp);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        // Items that appear together (a row of cards) come in one after another
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const el = entry.target as HTMLElement;
            el.style.animationDelay = `${Math.min(index * 0.1, 0.5)}s`;
            el.classList.replace('reveal-hidden', 'hero-in-up');
            el.addEventListener('animationend', cleanUp);
            observer.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -10% 0px' }
    );

    document.querySelectorAll('[data-reveal]').forEach((el) => {
      // Already on screen at load: leave it alone to avoid a flash
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('reveal-hidden');
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      // Without the observer nothing would show these again
      document.querySelectorAll('.reveal-hidden').forEach((el) => el.classList.remove('reveal-hidden'));
    };
  }, []);

  return null;
}
