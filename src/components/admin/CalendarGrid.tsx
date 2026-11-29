import { adminMonth, CHIP_LABELS, chipKind } from '@/lib/adminCalendar';
import { deliveryTime } from '@/lib/bookingStatus';
import { TODAY, type MonthView } from '@/lib/dates';
import { asText } from '@/lib/text';
import type { Booking } from '@/types/booking';

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

interface CalendarGridProps {
  month: MonthView;
  selected: string;
  bookings: Booking[];
  onSelectDay: (day: string) => void;
  onOpen: (b: Booking) => void;
}

/** The big month calendar with a chip per booking per day. */
export function CalendarGrid({
  month,
  selected,
  bookings,
  onSelectDay,
  onOpen,
}: CalendarGridProps) {
  const { blanks, days } = adminMonth(month, bookings);
  return (
    <div className="cal" id="grid">
      {WEEKDAYS.map((d) => (
        <div key={d} className="dow">
          {d}
        </div>
      ))}
      {Array.from({ length: blanks }, (_, i) => (
        <div key={'blank' + i} className="day o" />
      ))}
      {days.map((d) => (
        <div
          key={d.key}
          className={`day${d.weekend ? ' wk' : ''}${d.key === selected ? ' sl' : ''}`}
          data-d={d.key}
          onClick={() => onSelectDay(d.key)}
        >
          <span className={d.key === TODAY ? 'today' : ''}>{d.day}</span>
          {d.bookings.map((b) => {
            // Green = delivery (rental) date, red = return date, gray = days in between
            const kind = chipKind(b, d.key);
            const label = CHIP_LABELS[kind];
            return (
              <button
                key={b.id}
                className={`ev ev-${kind} s-${b.status}`}
                data-b={b.id}
                title={`${label}${b.status === 'Pending' ? ' (pending approval)' : ''}`}
                onClick={(e) => {
                  e.stopPropagation(); // open the booking, not select the day
                  onOpen(b);
                }}
              >
                {`${label} · ${asText(b.customer_name)}${kind === 'deliver' ? ' | ' + deliveryTime(b) : ''}`}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
