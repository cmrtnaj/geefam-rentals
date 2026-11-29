import { StatusBadge } from '@/components/admin/StatusBadge';
import { ITEM_NAMES } from '@/data/stock';
import { holdsStock } from '@/lib/bookingStatus';
import { TODAY } from '@/lib/dates';
import { asText } from '@/lib/text';
import type { Booking } from '@/types/booking';
import type { StockRow } from '@/types/stock';

interface BookedSummaryProps {
  bookings: Booking[];
  stock: StockRow[];
  onOpen: (b: Booking) => void;
}

const count = (b: Booking, item: string) => {
  const row: Record<string, unknown> = b;
  return Number(row[item]) || 0;
};
const sum = (list: Booking[], item: string) => list.reduce((a, b) => a + count(b, item), 0);

/* ===== BOOKED CHAIRS & TABLES SUMMARY (below the inventory) =====
   Every confirmed or delivered booking that is out now or still coming up (delivered ones stay
   listed until they are marked completed, even past the return date), with a totals row. */
export function BookedSummary({ bookings, stock, onOpen }: BookedSummaryProps) {
  const items = stock.length ? stock.map((s) => s.item) : Object.keys(ITEM_NAMES);
  const booked = bookings
    .filter((b) => holdsStock(b) && (b.return_date >= TODAY || b.status === 'Delivered'))
    .sort((a, b) => (a.rental_date < b.rental_date ? -1 : 1));
  // Pending requests don't hold stock yet; show them separately so nothing is a surprise
  const pending = bookings.filter((b) => b.status === 'Pending');

  return (
    <>
      <p className="inv-note" id="bsn">
        {pending.length
          ? `Awaiting approval (not counted): ${pending.length} request${pending.length === 1 ? '' : 's'} — ` +
            items.map((it) => `${sum(pending, it)} ${ITEM_NAMES[it] || it}`).join(', ')
          : 'No requests awaiting approval.'}
      </p>
      <div className="tw">
        <table id="bsum">
          <thead>
            <tr>
              <th>Reference ID</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Rental Date</th>
              <th>Date of Return</th>
              {items.map((it) => (
                <th key={it}>{ITEM_NAMES[it] || it}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {booked.length ? (
              booked.map((b) => (
                <tr key={b.id} data-b={b.id} onClick={() => onOpen(b)}>
                  <td>{asText(b.reference)}</td>
                  <td>{asText(b.customer_name)}</td>
                  <td>
                    <StatusBadge status={b.status} />
                  </td>
                  <td>{asText(b.rental_date)}</td>
                  <td className={b.status === 'Delivered' && b.return_date < TODAY ? 'warn' : ''}>
                    {asText(b.return_date)}
                  </td>
                  {items.map((it) => (
                    <td key={it}>{String(count(b, it))}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr style={{ cursor: 'default' }}>
                <td colSpan={5 + items.length}>No confirmed bookings out now or coming up</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={5}
              >{`Total booked (${booked.length} booking${booked.length === 1 ? '' : 's'})`}</td>
              {items.map((it) => (
                <td key={it}>{String(sum(booked, it))}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
