// hooks/useIsLandscape.ts
'use client';

import { useState, useEffect } from 'react';

/**
 * Returns true if the viewport is wider than it is tall.
 * Defaults to true on server/initial render to prevent hydration mismatch.
 */
export default function useIsLandscape(): boolean {
  const [isLandscape, setIsLandscape] = useState(true);

  useEffect(() => {
    // Safety check for SSR
    if (typeof window === 'undefined') return;

    const checkOrientation = () => {
      // We use dimensions rather than screen.orientation for better reliability 
      // across desktop resizing and older mobile browsers.
      setIsLandscape(window.innerWidth > window.innerHeight);
    };

    // Initial check
    checkOrientation();

    // Listen to both resize (desktop/soft keyboard) and orientationchange (mobile)
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  return isLandscape;
}