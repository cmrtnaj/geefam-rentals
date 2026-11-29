import { createContext, useContext, type Dispatch } from 'react';
import type { BookingAction, BookingState } from '@/state/bookingReducer';

export interface BookingContextValue {
  state: BookingState;
  dispatch: Dispatch<BookingAction>;
  /**
   * Picks a package and scrolls to the booking form. Used by the "Choose +" buttons and by the
   * chat widget's package picker, so both fill in the form the same way.
   */
  choosePackage: (id: string) => void;
  /** Loads availability again (after a booking is sent). */
  reloadAvailability: () => Promise<void>;
}

export const BookingContext = createContext<BookingContextValue | null>(null);

/** The booking form's shared state (package cards, booking form and chat widget). */
export function useBooking(): BookingContextValue {
  const value = useContext(BookingContext);
  if (!value) throw new Error('useBooking must be used inside <BookingProvider>');
  return value;
}
