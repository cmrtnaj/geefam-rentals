import { AVAILABILITY_TEXT } from '@/data/content';
import { useBooking } from '@/state/useBooking';

/** "Items available" / "Not enough stock" for the chosen dates and items. */
export function AvailabilityBox() {
  const { state } = useBooking();
  const text = AVAILABILITY_TEXT[state.range ?? 'initial'];
  return (
    <div className="availability-box" aria-live="polite">
      <div className="availability-title">
        <span id="availabilityTitle">{text.title}</span>
        <span id="availabilityStatus">{text.status}</span>
      </div>
      <div className="availability-copy" id="availabilityCopy">
        {text.copy}
      </div>
    </div>
  );
}
