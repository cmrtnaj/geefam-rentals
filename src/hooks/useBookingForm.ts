import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BOOKING_MESSAGES } from '@/data/content';
import { sendBooking } from '@/lib/api';
import { bookingProblem, buildBookingRequest, readBookingForm, toBookingData } from '@/lib/booking';
import { rentalDays } from '@/lib/dates';
import { env } from '@/lib/env';
import { initPlacesAutocomplete } from '@/lib/places';
import { priceSummary } from '@/lib/pricing';
import { useBooking } from '@/state/useBooking';

/** Sending the booking form: checks, the request, the result pop-up and the form's messages. */
export function useBookingForm() {
  const { state, dispatch, reloadAvailability } = useBooking();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [successHidden, setSuccessHidden] = useState(false);
  const addressRef = useRef<HTMLInputElement>(null);

  // Google Places autocomplete on the address box (only when a Maps key is set)
  useEffect(() => {
    if (addressRef.current) initPlacesAutocomplete(addressRef.current, env.googleMapsKey);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccessHidden(true);
    const data = toBookingData(readBookingForm(form));
    const problem = bookingProblem(data);
    if (problem) {
      setError(problem);
      return;
    }

    setSending(true);
    const { total, lines } = priceSummary(
      state.picked,
      state.quantities,
      state.rentalDate,
      state.returnDate,
    );
    const payload = buildBookingRequest(
      data,
      state.picked,
      total,
      rentalDays(state.rentalDate, state.returnDate),
    );
    try {
      const reply = await sendBooking(payload);
      const status = reply.status || 'Pending';
      dispatch({
        type: 'bookingSent',
        result: {
          confirmed: status === 'Confirmed',
          customerName: data.customerName,
          // n8n makes the real reference and works out the real price; ours are only fallbacks.
          // String(...) shows n8n's value as text, exactly as the old page did.
          // eslint-disable-next-line @typescript-eslint/no-base-to-string
          reference: String(reply.reference || payload.reference),
          rentalDate: data.rentalDate,
          returnDate: data.returnDate,
          deliveryTime: data.deliveryTime,
          address: data.address,
          chairs: data.chairs,
          tables6: data.tables6,
          tables4: data.tables4,
          days: payload.days,
          lines,
          total: Number(reply.estimatedTotal) || payload.estimatedTotal,
        },
      });
      form.reset();
      void reloadAvailability();
    } catch (err) {
      console.error('Booking send failed:', err);
      setError(BOOKING_MESSAGES.sendFailed);
    } finally {
      setSending(false);
    }
  }

  return { addressRef, error, sending, successHidden, submit };
}
