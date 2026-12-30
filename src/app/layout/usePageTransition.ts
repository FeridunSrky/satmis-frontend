import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';

const ENTER_TIMING: KeyframeAnimationOptions = {
  duration: 320,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
};

/**
 * Lets a new page rise into place. Animates the existing element instead of re-keying it, so
 * nested layouts keep their state; filter changes only touch the query string and stay still.
 */
export function usePageTransition(ref: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }
    previousPathname.current = pathname;
    const page = ref.current;
    // jsdom implements neither API
    if (!page?.animate || !window.matchMedia) {
      return;
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start: Keyframe = prefersReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, transform: 'translateY(12px)' };
    const animation = page.animate([start, {}], ENTER_TIMING);
    return () => animation.cancel();
  }, [pathname, ref]);
}
