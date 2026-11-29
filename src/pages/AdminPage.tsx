import { useState } from 'react';
import { flushSync } from 'react-dom';
import { BookingModal } from '@/components/admin/BookingModal';
import { BookingsView, type BookingFilters } from '@/components/admin/BookingsView';
import { CalendarView } from '@/components/admin/CalendarView';
import { FinancePanel } from '@/components/admin/FinancePanel';
import { InventoryView } from '@/components/admin/InventoryView';
import { LoginForm } from '@/components/admin/LoginForm';
import { Sidebar } from '@/components/admin/Sidebar';
import { TopBar } from '@/components/admin/TopBar';
import { QUESTIONS } from '@/data/admin';
import { useAdminData } from '@/hooks/useAdminData';
import { useStockEditor } from '@/hooks/useStockEditor';
import { AuthError } from '@/lib/api';
import type { DetailsButton } from '@/lib/bookingStatus';
import { currentMonth, shiftMonth, TODAY } from '@/lib/dates';
import { errorMessage } from '@/lib/text';
import { useAdminAuth } from '@/state/useAdminAuth';
import type { AdminSection } from '@/types/admin';
import type { Booking } from '@/types/booking';

/** The month the calendars show when the page opens. */
const START_MONTH = currentMonth();

/** The data-* id a row carries, read back as a number (how the old page looked bookings up). */
const idOf = (b: Booking) => +String(b.id);

export function AdminPage() {
  const auth = useAdminAuth();
  const { data, status, load, act, setStockTotal } = useAdminData();
  const editor = useStockEditor({ stock: data.stock, call: auth.call, load, setStockTotal });

  const [section, setSection] = useState<AdminSection>('cal');
  const [month, setMonth] = useState(START_MONTH);
  const [selected, setSelected] = useState(TODAY);
  const [inventoryDate, setInventoryDate] = useState(TODAY);
  const [filters, setFilters] = useState<BookingFilters>({ query: '', status: '', date: '' });
  const [period, setPeriod] = useState('month');
  // The details pop-up keeps the booking as it was when opened; signing out closes it
  const [details, setDetails] = useState<{
    booking: Booking;
    open: boolean;
    session: number;
  } | null>(null);

  const find = (id: number) => data.bookings.find((x) => x.id === id);
  const openDetails = (b: Booking) => {
    const booking = find(idOf(b));
    if (booking) setDetails({ booking, open: true, session: auth.session });
  };
  const onDetailsButton = (button: DetailsButton) => {
    if (!details) return;
    // The pop-up closes first (before the confirm question shows)
    flushSync(() => setDetails({ ...details, open: false }));
    if (button.action) void act(details.booking, button.action, QUESTIONS[button.action]);
  };
  const onTableAction = (b: Booking, action: 'approve' | 'decline') => {
    const booking = find(idOf(b));
    if (booking) void act(booking, action, QUESTIONS[action]);
  };

  return (
    <>
      <LoginForm />
      <div id="app" hidden={!auth.signedIn}>
        <Sidebar section={section} onSelect={setSection} />
        <div className="main">
          <TopBar
            status={status}
            onRefresh={() =>
              void load().catch((e: unknown) => e instanceof AuthError || alert(errorMessage(e)))
            }
            onSignOut={auth.signOutAndReload}
          />
          <CalendarView
            hidden={section !== 'cal'}
            bookings={data.bookings}
            month={month}
            selected={selected}
            onMoveMonth={(delta) => setMonth((m) => shiftMonth(m, delta))}
            onSelectDay={setSelected}
            onOpen={openDetails}
          />
          <BookingsView
            hidden={section !== 'bk'}
            bookings={data.bookings}
            filters={filters}
            onFilters={setFilters}
            onOpen={openDetails}
            onAct={onTableAction}
          />
          <InventoryView
            hidden={section !== 'pr'}
            data={data}
            date={inventoryDate}
            onDate={setInventoryDate}
            onToday={() => setInventoryDate(TODAY)}
            editor={editor}
            onOpen={openDetails}
          />
          <FinancePanel
            hidden={section !== 'fin'}
            bookings={data.bookings}
            period={period}
            onPeriod={setPeriod}
          />
        </div>
      </div>
      <BookingModal
        booking={details?.booking ?? null}
        open={Boolean(details?.open) && details?.session === auth.session}
        onButton={onDetailsButton}
      />
    </>
  );
}
