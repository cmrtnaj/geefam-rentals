import { useCallback, useEffect, useRef } from 'react';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { fetchAvailability } from '@/lib/api';
import type { Availability } from '@/types/availability';

const REFRESH_MS = 60000; // pick up stock changes and new bookings without a page reload

/**
 * Loads availability on start and every 60 s. `onLoaded` gets the new data, or null when it
 * couldn't be loaded (the previous data is then kept). Returns a function to load it again.
 */
export function useAvailability(onLoaded: (availability: Availability | null) => void) {
  const latest = useRef(onLoaded);
  useEffect(() => {
    latest.current = onLoaded;
  });

  const load = useCallback(async () => {
    let availability: Availability | null = null;
    try {
      availability = await fetchAvailability();
    } catch (e) {
      console.warn('Availability not loaded:', e);
    }
    latest.current(availability);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);
  useAutoRefresh(load, REFRESH_MS);
  return load;
}
