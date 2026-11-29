import { BookingsTable } from '@/components/admin/BookingsTable';
import { STATUS_FILTERS } from '@/data/admin';
import type { BookingAction } from '@/types/admin';
import type { Booking } from '@/types/booking';

export interface BookingFilters {
  query: string;
  status: string;
  date: string;
}

interface BookingsViewProps {
  hidden: boolean;
  bookings: Booking[];
  filters: BookingFilters;
  onFilters: (filters: BookingFilters) => void;
  onOpen: (b: Booking) => void;
  onAct: (b: Booking, action: Extract<BookingAction, 'approve' | 'decline'>) => void;
}

/** The Bookings section: every booking except pending ones (newest rental date first), then pending. */
export function BookingsView({
  hidden,
  bookings,
  filters,
  onFilters,
  onOpen,
  onAct,
}: BookingsViewProps) {
  const q = filters.query.toLowerCase();
  const listed = bookings
    .filter(
      (b) =>
        b.status !== 'Pending' &&
        (!filters.status || b.status === filters.status) &&
        (!filters.date || b.rental_date === filters.date) &&
        (!q || (b.reference + b.customer_name).toLowerCase().includes(q)),
    )
    .sort((a, b) => (a.rental_date < b.rental_date ? 1 : -1));
  const pending = bookings
    .filter((b) => b.status === 'Pending')
    .sort((a, b) => (a.created_at < b.created_at ? -1 : 1));

  return (
    <section className="pg" id="bk" hidden={hidden}>
      <h3 className="t">Booking List</h3>
      <div className="row fl">
        <input
          id="q"
          placeholder="Search reference or name"
          value={filters.query}
          onChange={(e) => onFilters({ ...filters, query: e.target.value })}
        />
        <select
          id="sf"
          value={filters.status}
          onChange={(e) => onFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          {STATUS_FILTERS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          id="df"
          type="date"
          title="Rental date"
          value={filters.date}
          onChange={(e) => onFilters({ ...filters, date: e.target.value })}
        />
      </div>
      <div className="tw">
        <BookingsTable id="all" bookings={listed} onOpen={onOpen} />
      </div>
      <h3 className="t">Pending Approval</h3>
      <div className="tw">
        <BookingsTable id="pend" bookings={pending} pending onOpen={onOpen} onAct={onAct} />
      </div>
    </section>
  );
}
