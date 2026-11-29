import { formatPeso } from '@/lib/money';
import type { BookingResult } from '@/state/bookingReducer';

/** The pop-up after sending: confirmed or pending, with the booking's details. */
export function BookingSummary({ result: r }: { result: BookingResult }) {
  return (
    <>
      <h3>{r.confirmed ? 'Booking confirmed 🎉' : 'Request received — pending approval'}</h3>
      <p>
        {r.confirmed
          ? `Thanks, ${r.customerName}! A confirmation email is on its way.`
          : `Thanks, ${r.customerName}! Your date needs availability verification, so we'll email you once the team has reviewed it.`}
      </p>
      {/* Each value line is one piece of text (as before), so it renders identically */}
      <p>
        <strong>Reference:</strong>
        {` ${r.reference}`}
        <br />
        <strong>Dates:</strong>
        {` ${r.rentalDate} to ${r.returnDate}`}
        <br />
        <strong>Delivery:</strong>
        {` ${r.deliveryTime} · ${r.address}`}
        <br />
        <strong>Items:</strong>
        {` ${r.chairs} chairs · ${r.tables6} × 6-ft · ${r.tables4} × 4-ft tables`}
        <br />
        <strong>{`Total (${r.days} day${r.days > 1 ? 's' : ''}):`}</strong>
        {` ${formatPeso(r.total)}`}
      </p>
    </>
  );
}
