/* ===== FINANCES =====
   Money = each booking's total (estimated_total), counted on its rental date.
   Booked revenue = Confirmed + Delivered + Completed. Pending, Declined and Cancelled are
   shown on their own and never added in. Payments aren't tracked, so "booked" means
   what customers owe, not what has been paid. */
import { formatPesoRounded } from '@/lib/money';
import type { Booking } from '@/types/booking';
import type { FinanceBucket, FinanceGroup, FinancePeriodKeys, FinanceRow } from '@/types/finance';

// A plain object on purpose: statuses are looked up exactly as the old page did.
const FIN_GROUP: Record<string, FinanceGroup | undefined> = {
  Completed: 'done',
  Confirmed: 'ahead',
  Delivered: 'ahead',
  Pending: 'pending',
  Declined: 'lost',
  Cancelled: 'lost',
};

/** The days (one month) or months (longer periods) the chosen period covers. */
export function financePeriod(p: string, today: string, bookings: Booking[]): FinancePeriodKeys {
  const y = +today.slice(0, 4),
    m = +today.slice(5, 7) - 1;
  const ym = (yy: number, mm: number) => {
    const d = new Date(yy, mm, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };
  const days = (yy: number, mm: number) =>
    Array.from(
      { length: new Date(yy, mm + 1, 0).getDate() },
      (_, i) => `${ym(yy, mm)}-${String(i + 1).padStart(2, '0')}`,
    );
  const months = (yy: number, mm: number, count: number) =>
    Array.from({ length: count }, (_, i) => ym(yy, mm + i));
  if (p === 'month') return { by: 'day', keys: days(y, m) };
  if (p === 'last')
    return {
      by: 'day',
      keys: days(new Date(y, m - 1, 1).getFullYear(), new Date(y, m - 1, 1).getMonth()),
    };
  if (p === 'year') return { by: 'month', keys: months(y, 0, 12) };
  if (p === '12') return { by: 'month', keys: months(y, m - 11, 12) };
  // All time: from the first booking's month to this month (or the last booking's month, if later)
  const now = ym(y, m),
    ds = bookings
      .map((b) => String(b.rental_date || '').slice(0, 7))
      .filter(Boolean)
      .sort();
  const first = ds.length && ds[0] < now ? ds[0] : now,
    last = ds.length && ds[ds.length - 1] > now ? ds[ds.length - 1] : now;
  const [fy, fm] = first.split('-').map(Number),
    [ly, lm] = last.split('-').map(Number);
  return { by: 'month', keys: months(fy, fm - 1, (ly - fy) * 12 + (lm - fm) + 1) };
}

const blank = (): FinanceBucket => ({
  done: 0,
  ahead: 0,
  pending: 0,
  lost: 0,
  doneN: 0,
  aheadN: 0,
  pendingN: 0,
  lostN: 0,
});

export interface FinanceSummary {
  by: 'day' | 'month';
  rows: FinanceRow[];
  /** The whole period. */
  tot: FinanceBucket;
  booked: number;
  bookedN: number;
}

/** Adds up every booking into its day/month of the period (bookings outside it are skipped). */
export function financeSummary(bookings: Booking[], period: string, today: string): FinanceSummary {
  const { by, keys } = financePeriod(period, today, bookings);
  const B = new Map(keys.map((k) => [k, blank()])),
    tot = blank(),
    cut = by === 'day' ? 10 : 7;
  for (const b of bookings) {
    const g = FIN_GROUP[b.status],
      c = B.get(String(b.rental_date || '').slice(0, cut));
    if (!g || !c) continue;
    const amt = Number(b.estimated_total) || 0;
    const n = `${g}N` as const;
    c[g] += amt;
    c[n]++;
    tot[g] += amt;
    tot[n]++;
  }
  const rows = keys.map((k) => {
    const c = B.get(k) ?? blank();
    return { k, c, v: c.done + c.ahead, n: c.doneN + c.aheadN };
  });
  return { by, rows, tot, booked: tot.done + tot.ahead, bookedN: tot.doneN + tot.aheadN };
}

/** The full name of a day or month, e.g. "November 27, 2026" or "November 2026". */
export const periodName = (k: string, by: 'day' | 'month'): string =>
  by === 'day'
    ? new Date(k + 'T00:00').toLocaleString('en', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : new Date(k + '-01T00:00').toLocaleString('en', { month: 'long', year: 'numeric' });

/** The x-axis label: the day number, or the short month (with the year on January / the first). */
export const tickLabel = (k: string, i: number, by: 'day' | 'month'): string =>
  by === 'day'
    ? String(+k.slice(8))
    : new Date(k + '-01T00:00').toLocaleString('en', { month: 'short' }) +
      (i === 0 || k.endsWith('-01') ? " '" + k.slice(2, 4) : '');

export interface ChartScale {
  step: number;
  /** Number of gridline steps (4 or 5). */
  ticks: number;
  top: number;
}

/** Clean axis steps (₱500, ₱1,000, ₱2,500 …), with headroom for the peak label. */
export function chartScale(max: number): ChartScale {
  const raw = max / 4,
    mag = 10 ** Math.floor(Math.log10(raw)),
    // `find` always succeeds (10 × mag ≥ raw); NaN mirrors the old code if it ever didn't
    step = ([1, 2, 2.5, 5, 10].find((s) => s * mag >= raw) ?? NaN) * mag,
    ticks = max > step * 4 * 0.88 ? 5 : 4;
  return { step, ticks, top: step * ticks };
}

/** Axis labels: "₱12.5K" style once the axis reaches ₱10,000, otherwise whole pesos. */
export const axisLabel = (v: number, top: number): string =>
  v && top >= 1e4 ? '₱' + +(v / 1e3).toFixed(1) + 'K' : formatPesoRounded(v);
