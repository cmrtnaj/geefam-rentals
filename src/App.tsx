import { BookingDialog } from '@/components/booking/BookingDialog';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { HomePage } from '@/pages/HomePage';
import { BookingProvider } from '@/state/BookingContext';

/**
 * The public site. The booking state is shared by the package cards, the booking form and the
 * chat widget (its package picker fills in the form like the "Choose +" buttons do).
 */
export function App() {
  return (
    <BookingProvider>
      <HomePage />
      <BookingDialog />
      <ChatWidget />
    </BookingProvider>
  );
}
