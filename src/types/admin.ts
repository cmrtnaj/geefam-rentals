import type { Booking } from './booking';
import type { StockRow } from './stock';

/** Everything the admin page can ask the `geefam-admin` webhook to do. */
export type AdminAction =
  'load' | 'approve' | 'decline' | 'deliver' | 'complete' | 'cancel' | 'stock_set';

/** The status-changing actions, each sent with `{ id }`. */
export type BookingAction = Extract<
  AdminAction,
  'approve' | 'decline' | 'deliver' | 'complete' | 'cancel'
>;

/** Extra fields sent next to `action` (the request body is `{ action, ...extra }`). */
export type AdminExtra = { id: number } | { item: string; total: number } | Record<string, never>;

/** The admin page's data: what the "load" action returns. */
export interface AdminData {
  bookings: Booking[];
  stock: StockRow[];
}

/** The admin page's sections (sidebar buttons). */
export type AdminSection = 'cal' | 'bk' | 'pr' | 'fin';
