import { packageField, requestedQuantities, type PickedPackages } from '@/lib/pricing';
import type { BookingRequest } from '@/types/booking';

/** Reference ID: "R" + 8 random digits, e.g. R48201937 (padStart keeps leading zeros). */
export const makeReference = (): string =>
  'R' + String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e8).padStart(8, '0');

/** The booking form's typed fields, as the browser reads them (`FormData`). */
export interface BookingFormFields {
  customerName: string;
  phone: string;
  email: string;
  rentalDate: string;
  returnDate: string;
  chairs: string;
  tables6: string;
  tables4: string;
  address: string;
  deliveryTime: string;
}

/** Reads the form's named fields, in the order they appear on the page. */
export function readBookingForm(form: HTMLFormElement): BookingFormFields {
  const data = new FormData(form);
  const text = (name: keyof BookingFormFields) => {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
  };
  return {
    customerName: text('customerName'),
    phone: text('phone'),
    email: text('email'),
    rentalDate: text('rentalDate'),
    returnDate: text('returnDate'),
    chairs: text('chairs'),
    tables6: text('tables6'),
    tables4: text('tables4'),
    address: text('address'),
    deliveryTime: text('deliveryTime'),
  };
}

/** The checked booking fields: quantities as numbers plus the total number of tables. */
export type BookingData = Omit<
  BookingRequest,
  'package' | 'estimatedTotal' | 'days' | 'reference' | 'submittedAt' | 'source'
>;

export function toBookingData(fields: BookingFormFields): BookingData {
  const q = requestedQuantities(fields);
  return {
    customerName: fields.customerName,
    phone: fields.phone,
    email: fields.email,
    rentalDate: fields.rentalDate,
    returnDate: fields.returnDate,
    chairs: q.chairs,
    tables6: q.tables6,
    tables4: q.tables4,
    address: fields.address,
    deliveryTime: fields.deliveryTime,
    tables: q.tables6 + q.tables4,
  };
}

/** The message shown when the form can't be sent yet, or '' when it can. */
export function bookingProblem(data: BookingData): string {
  if (data.returnDate <= data.rentalDate) return 'Return date must be after the rental date.';
  if (!data.chairs && !data.tables) return 'Please request at least one chair or one table.';
  return '';
}

/**
 * After a booking is sent, "Done" reloads the page so the next booking starts fresh
 * (latest availability, empty form, newest version of the page), back at the top.
 */
export function reloadFresh(): void {
  try {
    history.scrollRestoration = 'manual';
  } catch {
    /* not supported: the reload still happens */
  }
  window.scrollTo(0, 0);
  location.reload();
}

/** The request body for the booking webhook (key order matches the old site exactly). */
export const buildBookingRequest = (
  data: BookingData,
  picked: PickedPackages,
  estimatedTotal: number,
  days: number,
): BookingRequest => ({
  ...data,
  package: packageField(picked),
  estimatedTotal,
  days,
  reference: makeReference(),
  submittedAt: new Date().toISOString(),
  source: 'website',
});
