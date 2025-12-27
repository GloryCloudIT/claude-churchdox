'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface NavigationGuardProps {
  when: boolean;
  message?: string;
}

/**
 * NavigationGuard prevents accidental navigation away from a page
 * when there are unsaved changes
 */
export function NavigationGuard({
  when,
  message = 'You have unsaved changes. Are you sure you want to leave?',
}: NavigationGuardProps) {
  useEffect(() => {
    if (!when) return;

    // Prevent browser navigation (back button, close tab)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = message;
      return message;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [when, message]);

  return null;
}
