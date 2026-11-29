import { STOCK_ITEMS } from '@/data/stock';
import { dayKey, daysInMonth, toLocalISODate, type MonthView } from '@/lib/dates';
import type { Availability } from '@/types/availability';
import type { Quantities } from '@/types/stock';

/** Availability: a day is "full" when requested items + already-reserved items exceed stock. */
export function isDayFull(
  date: string,
  requested: Quantities,
  availability: Availability,
): boolean {
  const u = availability.usage[date] || {};
  const s = availability.stock;
  return STOCK_ITEMS.some(
    (k) => requested[k] > 0 && (u[k] || 0) + requested[k] > (s[k] ?? Infinity),
  );
}

/** Is any day from the rental date to the return date (both included) full? */
export function isRangeFull(
  start: string,
  end: string,
  requested: Quantities,
  availability: Availability,
): boolean {
  for (let d = new Date(start + 'T00:00'); toLocalISODate(d) <= end; d.setDate(d.getDate() + 1))
    if (isDayFull(toLocalISODate(d), requested, availability)) return true;
  return false;
}

/** What the availability box says: pick a date first, all available, or not enough stock. */
export type RangeState = 'choose' | 'available' | 'conflict';

export function rangeState(
  start: string,
  end: string,
  requested: Quantities,
  availability: Availability,
): RangeState {
  if (!start || !end) return 'choose';
  return isRangeFull(start, end, requested, availability) ? 'conflict' : 'available';
}

export interface CalendarDay {
  iso: string;
  day: number;
  /** Struck through: full for the requested items. */
  booked: boolean;
  /** Inside the chosen rental → return range. */
  selected: boolean;
  /** Past days, and (when picking the return date) days up to the rental date. */
  disabled: boolean;
}

/** The booking calendar's month: empty cells before day 1 (weeks start on Sunday), then the days. */
export function calendarMonth(
  view: MonthView,
  options: {
    rentalDate: string;
    returnDate: string;
    mode: 'rental' | 'return';
    requested: Quantities;
    availability: Availability;
    today: string;
  },
): { leadingBlanks: number; days: CalendarDay[] } {
  const { rentalDate: s, mode, requested, availability, today } = options;
  const e = options.returnDate || s;
  const days: CalendarDay[] = [];
  for (let d = 1; d <= daysInMonth(view); d++) {
    const iso = dayKey(view, d);
    days.push({
      iso,
      day: d,
      booked: isDayFull(iso, requested, availability),
      selected: Boolean(s) && iso >= s && iso <= e,
      // When picking the return date, only days after the rental date can be chosen
      disabled: iso < today || (mode === 'return' && Boolean(s) && iso <= s),
    });
  }
  return { leadingBlanks: new Date(view.year, view.month, 1).getDay(), days };
}
