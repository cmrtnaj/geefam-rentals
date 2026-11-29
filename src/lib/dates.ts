/** "YYYY-MM-DD" of a date in the visitor's own time zone (not UTC). */
export const toLocalISODate = (d: Date): string =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/** Today, fixed when the page loads (as before, a page left open past midnight keeps it). */
export const TODAY = toLocalISODate(new Date());

/** Return date = the day after the rental date (filled in automatically). */
export function nextDay(iso: string): string {
  const d = new Date(iso + 'T00:00');
  d.setDate(d.getDate() + 1);
  return toLocalISODate(d);
}

/**
 * Days = return date minus rental date (one rental day = 23 hours).
 * 16 → 17 = 1 day, 16 → 18 = 2 days, and so on. 1 until both dates are picked.
 */
export const rentalDays = (rentalDate: string, returnDate: string): number =>
  rentalDate && returnDate
    ? Math.max(
        1,
        Math.round(
          (new Date(returnDate + 'T00:00').getTime() - new Date(rentalDate + 'T00:00').getTime()) /
            864e5,
        ),
      )
    : 1;

/** "Tue, Dec 1, 2026" for a "YYYY-MM-DD" date (the booking receipt). */
export const longDate = (iso: string): string =>
  new Date(iso + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/** "1:30 PM" for a "13:30" time; anything else is shown as it is. */
export function time12(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  if (!m) return hhmm;
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}

/** A calendar month on screen (month is 0-based, like `Date`). */
export interface MonthView {
  year: number;
  month: number;
}

/** The month the page opens on: the current one. */
export function currentMonth(): MonthView {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** The month `delta` months before/after `view`. */
export function shiftMonth(view: MonthView, delta: number): MonthView {
  const d = new Date(view.year, view.month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** "November 2026". */
export const monthLabel = (view: MonthView): string =>
  new Date(view.year, view.month, 1).toLocaleString('en', { month: 'long', year: 'numeric' });

/** Number of days in the month. */
export const daysInMonth = (view: MonthView): number =>
  new Date(view.year, view.month + 1, 0).getDate();

/** "YYYY-MM-DD" for day `day` of the month. */
export const dayKey = (view: MonthView, day: number): string =>
  `${view.year}-${String(view.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
