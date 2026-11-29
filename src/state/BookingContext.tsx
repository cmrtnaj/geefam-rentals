import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { PACKAGES } from '@/data/packages';
import { useAvailability } from '@/hooks/useAvailability';
import { BookingContext, type BookingContextValue } from '@/state/useBooking';
import { bookingReducer, initialBookingState } from '@/state/bookingReducer';
import type { Availability } from '@/types/availability';

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bookingReducer, undefined, initialBookingState);

  const onAvailability = useCallback(
    (availability: Availability | null) => dispatch({ type: 'availabilityLoaded', availability }),
    [],
  );
  const reloadAvailability = useAvailability(onAvailability);

  const choosePackage = useCallback((id: string) => {
    if (!PACKAGES.some((x) => x.id === id)) return;
    // Update the form first, then scroll, in that order (as before)
    flushSync(() => dispatch({ type: 'pickPackage', id }));
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({ state, dispatch, choosePackage, reloadAvailability }),
    [state, choosePackage, reloadAvailability],
  );
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
