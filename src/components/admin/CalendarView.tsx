import { CalendarGrid } from '@/components/admin/CalendarGrid';
import { DayBookings } from '@/components/admin/DayBookings';
import { MiniCalendar } from '@/components/admin/MiniCalendar';
import { deliveryTime, isLive, isOnDay } from '@/lib/bookingStatus';
import { TODAY, type MonthView } from '@/lib/dates';
import type { Booking } from '@/types/booking';

interface CalendarViewProps {
  hidden: boolean;
  bookings: Booking[];
  month: MonthView;
  /** The selected day ("YYYY-MM-DD"), today at first. */
  selected: string;
  onMoveMonth: (delta: number) => void;
  onSelectDay: (day: string) => void;
  onOpen: (b: Booking) => void;
}

/** The Calendar section: big date, mini calendar, the day's and upcoming bookings, month grid. */
export function CalendarView({
  hidden,
  bookings,
  month,
  selected,
  onMoveMonth,
  onSelectDay,
  onOpen,
}: CalendarViewProps) {
  const sd = new Date(selected + 'T00:00');
  const onSelected = bookings
    .filter((b) => isLive(b) && isOnDay(b, selected))
    .sort((a, b) => (deliveryTime(a) < deliveryTime(b) ? -1 : 1));
  const upcoming = bookings
    .filter((b) => isLive(b) && b.rental_date > selected)
    .sort((a, b) => (a.rental_date < b.rental_date ? -1 : 1))
    .slice(0, 8);

  return (
    <section className="pg" id="cal" hidden={hidden}>
      <h3 className="t">Calendar</h3>
      <div className="cw">
        <aside>
          <div className="big" id="bigd">
            {`${String(sd.getDate()).padStart(2, '0')} `}
            <small>
              {sd.toLocaleString('en', { month: 'long', year: 'numeric' })}
              <br />
              {sd.toLocaleString('en', { weekday: 'long' })}
            </small>
          </div>
          <MiniCalendar
            month={month}
            selected={selected}
            bookings={bookings}
            onMoveMonth={onMoveMonth}
            onSelectDay={onSelectDay}
          />
          <div className="pnl">
            <h4 id="tt">{selected === TODAY ? "Today's Bookings" : selected + ' Bookings'}</h4>
            <div id="tl">
              <DayBookings bookings={onSelected} onOpen={onOpen} />
            </div>
          </div>
          <div className="pnl">
            <h4>Upcoming Bookings</h4>
            <div id="ul">
              <DayBookings bookings={upcoming} withDate onOpen={onOpen} />
            </div>
          </div>
        </aside>
        <div>
          <CalendarGrid
            month={month}
            selected={selected}
            bookings={bookings}
            onSelectDay={onSelectDay}
            onOpen={onOpen}
          />
          {/* What the colors in the calendar mean */}
          <div className="cal-legend">
            <span>
              <i className="sw sw-deliver"></i>Delivery date
            </span>
            <span>
              <i className="sw sw-return"></i>Return date
            </span>
            <span>
              <i className="sw sw-out"></i>In use (multi-day rental)
            </span>
            <span>
              <i className="sw sw-pending"></i>Dashed edge = pending approval
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
