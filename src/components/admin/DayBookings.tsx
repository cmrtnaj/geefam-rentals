import { Fragment } from 'react';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { deliveryTime } from '@/lib/bookingStatus';
import { asText } from '@/lib/text';
import type { Booking } from '@/types/booking';

interface DayBookingsProps {
  bookings: Booking[];
  /** Show each booking's rental date under it (the "Upcoming" list). */
  withDate?: boolean;
  onOpen: (b: Booking) => void;
}

/** A short booking list next to the calendar ("None" when empty). */
export function DayBookings({ bookings, withDate, onOpen }: DayBookingsProps) {
  if (!bookings.length) return 'None';
  return bookings.map((b) => (
    <Fragment key={b.id}>
      <div data-b={b.id} style={{ cursor: 'pointer' }} onClick={() => onOpen(b)}>
        <StatusBadge status={b.status} /> <strong>{deliveryTime(b)}</strong>
        {` ${asText(b.customer_name)}`}
      </div>
      {withDate && <small>{asText(b.rental_date)}</small>}
    </Fragment>
  ));
}
