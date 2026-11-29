import { StatusBadge } from '@/components/admin/StatusBadge';
import { Modal } from '@/components/layout/Modal';
import { deliveryTime, detailsButtons, type DetailsButton } from '@/lib/bookingStatus';
import { asText } from '@/lib/text';
import type { Booking } from '@/types/booking';

interface BookingModalProps {
  /** The booking as it was when the pop-up opened (null before it's first opened). */
  booking: Booking | null;
  open: boolean;
  onButton: (button: DetailsButton) => void;
}

/** Booking details with approve / decline / deliver / complete / cancel, by status. */
export function BookingModal({ booking: b, open, onButton }: BookingModalProps) {
  const rows: [string, string][] = b
    ? [
        ['Customer', asText(b.customer_name)],
        ['Phone', asText(b.phone)],
        ['Email', asText(b.email)],
        ['Booked on', asText(String(b.created_at || '').slice(0, 10))],
        [
          'Rental / Return',
          `${asText(b.rental_date)} to ${asText(b.return_date)} (${b.days || 1} day/s)`,
        ],
        ['Delivery time', asText(deliveryTime(b))],
        ['Address', asText(b.address)],
        ['Items', `${b.chairs} chairs · ${b.tables6} × 6-ft · ${b.tables4} × 4-ft`],
        ['Total', '₱' + asText(b.estimated_total)],
      ]
    : [];
  return (
    <Modal
      id="md"
      bodyId="mb"
      actionsId="ma"
      open={open}
      cardStyle={{ maxWidth: '520px' }}
      actions={
        b &&
        detailsButtons(b.status).map((button) => (
          <button
            key={button.label}
            className={'btn sm ' + (button.className || 'btn-primary')}
            onClick={() => onButton(button)}
          >
            {button.label}
          </button>
        ))
      }
    >
      {b && (
        <>
          <h3>
            {`${asText(b.reference)} `}
            <StatusBadge status={b.status} />
          </h3>
          <div className="dl">
            {rows.map(([label, value]) => [
              <b key={label + ':b'}>{label}</b>,
              <span key={label + ':s'}>{value}</span>,
            ])}
          </div>
        </>
      )}
    </Modal>
  );
}
