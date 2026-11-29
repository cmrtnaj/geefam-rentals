/**
 * Booking lifecycle: Pending → Confirmed → Delivered → Completed (or Declined / Cancelled).
 * Confirmed and Delivered bookings hold stock; Completed (picked up) releases it.
 */
export type BookingStatus =
  'Pending' | 'Confirmed' | 'Delivered' | 'Completed' | 'Declined' | 'Cancelled';

/**
 * A booking row from Supabase, as the admin webhook's "load" action returns it.
 * `status` is trimmed on load ("  Confirmed " → "Confirmed") and is usually a
 * {@link BookingStatus}, but any text n8n sends is kept and shown as-is.
 */
export type Booking = {
  id: number;
  reference: string;
  customer_name: string;
  phone: string;
  email: string;
  created_at: string;
  rental_date: string;
  return_date: string;
  /** "09:00:00" */
  delivery_time: string;
  address: string;
  chairs: number;
  tables6: number;
  tables4: number;
  estimated_total: number;
  days: number;
  status: string;
};

/** The booking the website sends to the `geefam-booking` webhook (keys in this order). */
export interface BookingRequest {
  customerName: string;
  phone: string;
  email: string;
  rentalDate: string;
  returnDate: string;
  chairs: number;
  tables6: number;
  tables4: number;
  address: string;
  deliveryTime: string;
  tables: number;
  /** Picked packages, e.g. "basic x2, family", or "custom". */
  package: string;
  estimatedTotal: number;
  days: number;
  /** "R" + 8 random digits; n8n makes the real one. */
  reference: string;
  submittedAt: string;
  source: 'website';
}

/**
 * What `geefam-booking` answers. Every field is optional and only trusted as a fallback
 * display value: n8n works out the real reference and price.
 */
export interface BookingReply {
  status: unknown;
  reference: unknown;
  estimatedTotal: unknown;
}
