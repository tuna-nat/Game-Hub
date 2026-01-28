'use client';

import React, { ComponentType, useEffect, useState } from 'react';
import useIsLandscape from '@/hooks/useIsLandscape';
import OrientationOverlay from '@/components/ui/OrientationOverlay';

/**
 * HOC that enforces landscape orientation.
 * If the device is in portrait, it blocks the view with an overlay.
 * * @param WrappedComponent The component to protect (e.g. The Game)
 */
export function withLandscapeOnly<P extends object>(WrappedComponent: ComponentType<P>) {
  // We return a new Functional Component
  return function WithLandscapeComponent(props: P) {
    const isLandscape = useIsLandscape();
    const [hasMounted, setHasMounted] = useState(false);

    // Prevent hydration mismatch by waiting for mount
    useEffect(() => {
      setHasMounted(true);
    }, []);

    // 1. Server-side / Initial Load: Render nothing or loader to avoid flash
    if (!hasMounted) return null;

    // 2. Portrait Mode: Render the Blocking Overlay
    // We intentionally render ONLY the overlay here.
    if (!isLandscape) {
      return <OrientationOverlay isLandscape = { isLandscape } />;
    }

    // 3. Landscape Mode: Render the Game
    // We treat the game as the "Child" that only exists in the correct context.
    return <WrappedComponent {...props} />;
  };
}