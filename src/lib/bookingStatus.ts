import type { BookingAction } from '@/types/admin';
import type { Booking, BookingStatus } from '@/types/booking';
import type { StockRow } from '@/types/stock';

/* Booking lifecycle: Pending → Confirmed → Delivered → Completed (or Declined / Cancelled).
   Confirmed and Delivered bookings hold stock; Completed (picked up) releases it. */

/** Is day d between the booking's rental and return date (both included)? */
export const isOnDay = (b: Booking, d: string): boolean => b.rental_date <= d && d <= b.return_date;

const HOLDS_STOCK: readonly string[] = ['Confirmed', 'Delivered'] satisfies BookingStatus[];
const LIVE: readonly string[] = ['Confirmed', 'Delivered', 'Pending'] satisfies BookingStatus[];

/** Confirmed and Delivered bookings hold stock. */
export const holdsStock = (b: Booking): boolean => HOLDS_STOCK.includes(b.status);

/**
 * Items are out on day d if booked for that day, or delivered and still not picked up after
 * the return date (counted up to today).
 */
export const isOutOnDay = (b: Booking, d: string, today: string): boolean =>
  holdsStock(b) && (isOnDay(b, d) || (b.status === 'Delivered' && b.return_date < d && d <= today));

/** Bookings shown on the calendar and in the day lists. */
export const isLive = (b: Booking): boolean => LIVE.includes(b.status);

/** "09:00" from the delivery_time column ("09:00:00"). */
export const deliveryTime = (b: Booking): string => String(b.delivery_time || '').slice(0, 5);

/** How a status is written on the badges. */
export const statusLabel = (s: string): string => (s === 'Pending' ? 'Pending Approval' : s);

/** Keep one row per key, in case n8n sends repeats (the last copy wins, at the first position). */
function uniqueBy<T>(list: T[], key: (x: T) => unknown): T[] {
  return [...new Map(list.map((x) => [key(x), x])).values()];
}

/**
 * Cleans the "load" reply: one row per booking id / stock item, and stray spaces around a status
 * are ignored (e.g. "   Confirmed") so it still counts against stock.
 */
export function normalizeLoad(
  bookings: Booking[],
  stock: StockRow[],
): { bookings: Booking[]; stock: StockRow[] } {
  return {
    bookings: uniqueBy(bookings, (b) => b.id).map((b) => ({
      ...b,
      status: String(b.status || '').trim(),
    })),
    stock: uniqueBy(stock, (s) => s.item),
  };
}

/** A button in the booking details pop-up. Without an action it just closes the pop-up. */
export interface DetailsButton {
  label: string;
  /** Extra button class; the default is the green "btn-primary". */
  className?: string;
  action?: BookingAction;
}

/** The details pop-up's buttons for a booking's status (always ending with Close). */
export function detailsButtons(status: string): DetailsButton[] {
  const buttons: DetailsButton[] = [];
  if (status === 'Pending')
    buttons.push(
      { label: 'Approve', action: 'approve' },
      { label: 'Decline', className: 'red', action: 'decline' },
    );
  if (status === 'Confirmed')
    buttons.push(
      { label: 'Mark as delivered', action: 'deliver' },
      { label: 'Cancel booking', className: 'red', action: 'cancel' },
    );
  if (status === 'Delivered') buttons.push({ label: 'Mark as completed', action: 'complete' });
  buttons.push({ label: 'Close', className: 'btn-outline' });
  return buttons;
}
