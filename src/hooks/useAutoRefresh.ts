import { useEffect, useRef } from 'react';

/** Calls `callback` every `ms` milliseconds while `enabled`; stops on unmount or when disabled. */
export function useAutoRefresh(callback: () => unknown, ms: number, enabled = true): void {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => latest.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, enabled]);
}
