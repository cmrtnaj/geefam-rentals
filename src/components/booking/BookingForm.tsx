import { ArrowRight } from 'lucide-react';
import { AvailabilityBox } from '@/components/booking/AvailabilityBox';
import { AvailabilityCalendar } from '@/components/booking/AvailabilityCalendar';
import { PriceBox } from '@/components/booking/PriceBox';
import { QuantityField } from '@/components/booking/QuantityField';
import { SelectedPackages } from '@/components/booking/SelectedPackages';
import { LIMITS } from '@/data/packages';
import { useBookingForm } from '@/hooks/useBookingForm';
import { useBooking } from '@/state/useBooking';

/** The rental booking request form. */
export function BookingForm() {
  const { state, dispatch } = useBooking();
  const { addressRef, error, sending, successHidden, submit } = useBookingForm();

  return (
    <form id="bookingForm" onSubmit={(e) => void submit(e)}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="customerName">Full Name *</label>
          <input
            id="customerName"
            name="customerName"
            autoComplete="name"
            placeholder="Your name"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phone">Mobile Number *</label>
          <input
            id="phone"
            name="phone"
            autoComplete="tel"
            type="tel"
            placeholder="09XX XXX XXXX"
            required
          />
        </div>
        <div className="field full">
          <label htmlFor="email">Email Address *</label>
          <input
            id="email"
            name="email"
            autoComplete="email"
            type="email"
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="rentalDate">Rental Date *</label>
          <input
            id="rentalDate"
            name="rentalDate"
            className="cal-input"
            readOnly
            placeholder="Select date"
            required
            value={state.rentalDate}
            onClick={() => dispatch({ type: 'openCalendar', mode: 'rental' })}
          />
        </div>
        <div className="field">
          <label htmlFor="returnDate">Return Date</label>
          <input
            id="returnDate"
            name="returnDate"
            className="cal-input"
            readOnly
            placeholder="Set after you pick a rental date"
            required
            value={state.returnDate}
            // The return date is filled in automatically, but can be changed for rentals longer
            // than 23 hours (only once a rental date is picked)
            onClick={() =>
              dispatch({ type: 'openCalendar', mode: state.rentalDate ? 'return' : 'rental' })
            }
          />
        </div>
        <div className="field full cal-wrap">
          <AvailabilityCalendar />
        </div>
        <SelectedPackages />
        <div className="field full qty-group">
          <QuantityField item="chairs" label="Chairs" max={LIMITS.chairs} />
          <QuantityField item="tables6" label="6-ft Tables" max={100} />
          <QuantityField item="tables4" label="4-ft Tables" max={100} />
        </div>
        <div className="field full">
          <label htmlFor="address">Delivery Address*</label>
          <input
            ref={addressRef}
            id="address"
            name="address"
            autoComplete="street-address"
            placeholder="Barangay, city or municipality"
            required
          />
        </div>
        <div className="field full">
          <label htmlFor="deliveryTime">Preferred Delivery Time *</label>
          <input id="deliveryTime" name="deliveryTime" type="time" required />
        </div>
      </div>
      <AvailabilityBox />
      <PriceBox />
      <p className="form-error" id="formError" role="alert">
        {error}
      </p>
      <button
        className="btn btn-primary"
        type="submit"
        style={{ width: '100%' }}
        disabled={sending}
      >
        {sending ? (
          'Sending…'
        ) : (
          <>
            Submit Booking Request <ArrowRight size={16} aria-hidden="true" />
          </>
        )}
      </button>
      <div
        className="success-panel"
        id="successPanel"
        role="status"
        style={successHidden ? { display: 'none' } : undefined}
      />
    </form>
  );
}
