'use client';

import { useEffect, useRef } from 'react';

interface TouchGuardProps {
  children: React.ReactNode;
  enabled?: boolean;
}

/**
 * TouchGuard prevents iOS swipe-back navigation on critical pages
 * by blocking horizontal touch gestures
 */
export function TouchGuard({ children, enabled = true }: TouchGuardProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    let startX = 0;
    let startY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const deltaX = Math.abs(e.touches[0].clientX - startX);
      const deltaY = Math.abs(e.touches[0].clientY - startY);

      // If horizontal swipe is detected (and greater than vertical),
      // prevent it to block iOS back navigation
      if (deltaX > deltaY && deltaX > 10) {
        e.preventDefault();
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
    };
  }, [enabled]);

  return (
    <div ref={containerRef} className="h-full">
      {children}
    </div>
  );
}
