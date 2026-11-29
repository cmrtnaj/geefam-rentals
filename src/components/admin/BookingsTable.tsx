import { StatusBadge } from '@/components/admin/StatusBadge';
import { BOOKING_COLUMNS } from '@/data/admin';
import { deliveryTime } from '@/lib/bookingStatus';
import { asText } from '@/lib/text';
import type { BookingAction } from '@/types/admin';
import type { Booking } from '@/types/booking';

interface BookingsTableProps {
  id: string;
  bookings: Booking[];
  /** The Pending Approval table: an Action column with Approve / Decline. */
  pending?: boolean;
  onOpen: (b: Booking) => void;
  onAct?: (b: Booking, action: Extract<BookingAction, 'approve' | 'decline'>) => void;
}

export function BookingsTable({ id, bookings, pending, onOpen, onAct }: BookingsTableProps) {
  return (
    <table id={id}>
      <thead>
        <tr>
          {BOOKING_COLUMNS.map((c) => (
            <th key={c}>{c}</th>
          ))}
          {pending && <th>Action</th>}
        </tr>
      </thead>
      <tbody>
        {bookings.length ? (
          bookings.map((b) => (
            <tr key={b.id} data-b={b.id} onClick={() => onOpen(b)}>
              <td>{asText(b.reference)}</td>
              <td>{asText(b.customer_name)}</td>
              <td>
                <StatusBadge status={b.status} />
              </td>
              <td>{asText(String(b.created_at || '').slice(0, 10))}</td>
              <td>{asText(b.rental_date)}</td>
              <td>{asText(b.return_date)}</td>
              <td>{deliveryTime(b)}</td>
              <td>{String(b.chairs)}</td>
              <td>{String(b.tables4)}</td>
              <td>{String(b.tables6)}</td>
              <td>{asText(b.phone)}</td>
              <td>{asText(b.email)}</td>
              <td>{asText(b.address)}</td>
              <td>{`₱${asText(b.estimated_total)}`}</td>
              {pending && (
                <td>
                  <button
                    className="btn btn-primary sm"
                    data-a="approve"
                    data-i={b.id}
                    onClick={(e) => {
                      e.stopPropagation(); // the button, not the row's details pop-up
                      onAct?.(b, 'approve');
                    }}
                  >
                    Approve
                  </button>{' '}
                  <button
                    className="btn red sm"
                    data-a="decline"
                    data-i={b.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAct?.(b, 'decline');
                    }}
                  >
                    Decline
                  </button>
                </td>
              )}
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={pending ? 15 : 14}>
              {pending ? 'No pending requests 🎉' : 'No bookings'}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
