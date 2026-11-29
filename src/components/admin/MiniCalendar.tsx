import { adminMonth } from '@/lib/adminCalendar';
import { monthLabel, TODAY, type MonthView } from '@/lib/dates';
import type { Booking } from '@/types/booking';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface MiniCalendarProps {
  month: MonthView;
  selected: string;
  bookings: Booking[];
  onMoveMonth: (delta: number) => void;
  onSelectDay: (day: string) => void;
}

/** The small month calendar (with the month arrows); dots mark days with bookings. */
export function MiniCalendar({
  month,
  selected,
  bookings,
  onMoveMonth,
  onSelectDay,
}: MiniCalendarProps) {
  const { blanks, days } = adminMonth(month, bookings);
  return (
    <div className="mini-box">
      <div className="row">
        <button className="btn btn-outline sm" data-n="-1" onClick={() => onMoveMonth(-1)}>
          ‹
        </button>
        <strong id="mt">{monthLabel(month)}</strong>
        <button className="btn btn-outline sm" data-n="1" onClick={() => onMoveMonth(1)}>
          ›
        </button>
      </div>
      <div className="mini" id="mini">
        {WEEKDAYS.map((x, i) => (
          <b key={i}>{x}</b>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={'blank' + i} />
        ))}
        {days.map((d) => (
          <span
            key={d.key}
            className={`${d.key === selected ? 'sel' : ''}${d.key === TODAY ? ' td' : ''}${d.bookings.length ? ' has' : ''}`}
            data-d={d.key}
            onClick={() => onSelectDay(d.key)}
          >
            {d.day}
          </span>
        ))}
      </div>
    </div>
  );
}
