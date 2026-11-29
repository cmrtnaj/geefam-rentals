/**
 * How a booking's money is counted on the Finances page:
 * done = Completed, ahead = Confirmed/Delivered, pending = Pending, lost = Declined/Cancelled.
 */
export type FinanceGroup = 'done' | 'ahead' | 'pending' | 'lost';

/** The Finances "Period" choices. */
export type FinancePeriod = 'month' | 'last' | 'year' | '12' | 'all';

/** Totals (pesos) and counts per group for one day or month, or for the whole period. */
export interface FinanceBucket {
  done: number;
  ahead: number;
  pending: number;
  lost: number;
  doneN: number;
  aheadN: number;
  pendingN: number;
  lostN: number;
}

/** One chart column / table row: a day ("YYYY-MM-DD") or month ("YYYY-MM"). */
export interface FinanceRow {
  k: string;
  c: FinanceBucket;
  /** Booked revenue (done + ahead). */
  v: number;
  /** Number of booked bookings. */
  n: number;
}

/** The days (one month) or months (longer periods) the chosen period covers. */
export interface FinancePeriodKeys {
  by: 'day' | 'month';
  keys: string[];
}
