import { isLive, isOnDay } from '@/lib/bookingStatus';
import { dayKey, daysInMonth, type MonthView } from '@/lib/dates';
import type { Booking } from '@/types/booking';

export interface AdminDay {
  key: string;
  day: number;
  /** Saturday or Sunday. */
  weekend: boolean;
  /** Confirmed, delivered and pending bookings on this day. */
  bookings: Booking[];
}

/** The admin month: empty cells before day 1 (weeks start on Monday), then the days. */
export function adminMonth(
  view: MonthView,
  bookings: Booking[],
): { blanks: number; days: AdminDay[] } {
  const blanks = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
  const days: AdminDay[] = [];
  for (let d = 1; d <= daysInMonth(view); d++) {
    const key = dayKey(view, d);
    days.push({
      key,
      day: d,
      weekend: (blanks + d - 1) % 7 >= 5,
      bookings: bookings.filter((b) => isLive(b) && isOnDay(b, key)),
    });
  }
  return { blanks, days };
}

/** Which day of a booking a calendar chip is on: delivery (rental) date, return date, or in use. */
export type ChipKind = 'deliver' | 'return' | 'out';

export const chipKind = (b: Booking, day: string): ChipKind =>
  day === b.rental_date ? 'deliver' : day === b.return_date ? 'return' : 'out';

export const CHIP_LABELS: Record<ChipKind, string> = {
  deliver: 'Delivery',
  return: 'Return',
  out: 'In use',
};
