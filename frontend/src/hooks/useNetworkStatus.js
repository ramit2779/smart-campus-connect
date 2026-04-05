/**
 * useNetworkStatus
 * Detects browser online/offline state and fires a callback on change.
 * Returns: { isOnline: boolean }
 */

import { useState, useEffect } from 'react';

export function useNetworkStatus(onChange) {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      onChange?.(true);
    }
    function handleOffline() {
      setIsOnline(false);
      onChange?.(false);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onChange]);

  return { isOnline };
}
