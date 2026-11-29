import { BOOKING_MESSAGES } from '@/data/content';
import { calendarMonth } from '@/lib/availability';
import { monthLabel, TODAY } from '@/lib/dates';
import { requestedQuantities } from '@/lib/pricing';
import { useBooking } from '@/state/useBooking';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** The date picker under the date boxes: struck-through days are full for the requested items. */
export function AvailabilityCalendar() {
  const { state, dispatch } = useBooking();
  // Right after a booking is sent, the calendar still shows that request until availability reloads
  const shown = state.calendarFrozen ?? state;
  const { leadingBlanks, days } = calendarMonth(state.calendarView, {
    rentalDate: shown.rentalDate,
    returnDate: shown.returnDate,
    mode: state.calendarMode,
    requested: requestedQuantities(shown.quantities),
    availability: state.availability,
    today: TODAY,
  });

  return (
    <div id="calendar" className="calendar" hidden={!state.calendarOpen}>
      <div className="cal-head">
        <button
          type="button"
          data-nav="-1"
          onClick={() => dispatch({ type: 'moveCalendar', delta: -1 })}
        >
          ‹
        </button>
        <strong>{monthLabel(state.calendarView)}</strong>
        <button
          type="button"
          data-nav="1"
          onClick={() => dispatch({ type: 'moveCalendar', delta: 1 })}
        >
          ›
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="cal-dow">
            {d}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={'blank' + i} />
        ))}
        {days.map((d) => (
          <button
            key={d.iso}
            type="button"
            className={`cal-day${d.booked ? ' booked' : ''}${d.selected ? ' sel' : ''}`}
            data-date={d.iso}
            disabled={d.disabled}
            onClick={() => dispatch({ type: 'pickDate', date: d.iso })}
          >
            {d.day}
          </button>
        ))}
      </div>
      <p className="cal-key">{BOOKING_MESSAGES.calendarKey}</p>
    </div>
  );
}
