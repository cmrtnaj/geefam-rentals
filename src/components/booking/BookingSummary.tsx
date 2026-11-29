import { Barcode } from '@/components/booking/Barcode';
import { longDate, time12 } from '@/lib/dates';
import { formatPeso, plural } from '@/lib/money';
import type { BookingResult } from '@/state/bookingReducer';

/**
 * The pop-up after sending, drawn as a paper receipt: confirmed or pending, the booking's
 * details, one line per item (per day), the total and a barcode. The receipt email from n8n
 * (n8n/email-confirmed.html and email-pending.html) looks the same.
 */
export function BookingSummary({ result: r }: { result: BookingResult }) {
  const perDay = r.lines.reduce((sum, line) => sum + line.amount, 0);
  const items = [
    r.chairs ? plural(r.chairs, 'chair') : '',
    r.tables6 ? `${r.tables6} × 6-ft table${r.tables6 > 1 ? 's' : ''}` : '',
    r.tables4 ? `${r.tables4} × 4-ft table${r.tables4 > 1 ? 's' : ''}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const details: [string, string][] = [
    ['Name', r.customerName],
    ['Rental date', longDate(r.rentalDate)],
    ['Return date', longDate(r.returnDate)],
    ['Delivery time', time12(r.deliveryTime)],
    ['Address', r.address],
    ['Items', items],
  ];

  return (
    <>
      <div className="receipt-head">
        <img className="receipt-logo" src="logo.png" alt="" width="52" height="52" />
        <h3 className="receipt-title">Receipt</h3>
        <p className="receipt-meta">
          GeeFam Rentals
          <br />
          {`Reference ${r.reference}`}
        </p>
        <span className={`receipt-status ${r.confirmed ? 'is-confirmed' : 'is-pending'}`}>
          {r.confirmed ? 'Booking confirmed' : 'Pending approval'}
        </span>
      </div>

      <p className="receipt-message">
        {r.confirmed
          ? `Thanks, ${r.customerName}! A confirmation email is on its way.`
          : `Thanks, ${r.customerName}! Your date needs availability verification, so we'll email you once the team has reviewed it.`}
      </p>

      <dl className="receipt-details">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {r.lines.length > 0 && (
        <ul className="receipt-lines">
          {r.lines.map((line) => (
            <li key={line.label}>
              <span>{line.label}</span>
              <span>{formatPeso(line.amount)}</span>
            </li>
          ))}
          {r.days > 1 && (
            <>
              <li className="receipt-sub">
                <span>Per day</span>
                <span>{formatPeso(perDay)}</span>
              </li>
              <li className="receipt-sub">
                <span>Days</span>
                <span>{`× ${r.days}`}</span>
              </li>
            </>
          )}
        </ul>
      )}

      <div className="receipt-total">
        <span>
          {r.confirmed ? 'Total' : 'Estimated total'}
          <small>{`for ${plural(r.days, 'day')}`}</small>
        </span>
        <strong>{formatPeso(r.total)}</strong>
      </div>

      <div className="receipt-foot">
        <p>Thank you for booking with GeeFam</p>
        <Barcode value={r.reference} />
        <p className="receipt-ref">{r.reference}</p>
      </div>
    </>
  );
}
