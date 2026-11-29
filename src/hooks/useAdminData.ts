import { useCallback, useEffect, useState } from 'react';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { AuthError, loadReplyLists } from '@/lib/api';
import { normalizeLoad } from '@/lib/bookingStatus';
import { errorMessage } from '@/lib/text';
import { useAdminAuth } from '@/state/useAdminAuth';
import type { AdminData, BookingAction } from '@/types/admin';
import type { Booking } from '@/types/booking';
import type { StockRow } from '@/types/stock';

const EMPTY: AdminData = { bookings: [], stock: [] };
const REFRESH_MS = 60000;
const isList = (value: unknown): value is unknown[] => Array.isArray(value);

/** The admin page's bookings and stock: loading, the 60 s refresh and the booking actions. */
export function useAdminData() {
  const { call, signedIn, session, currentSession } = useAdminAuth();
  const [loaded, setLoaded] = useState<{ session: number; data: AdminData }>({
    session: 0,
    data: EMPTY,
  });
  // The message next to Refresh when n8n can't be reached
  const [status, setStatus] = useState('');
  // Signing out empties the page's data (until the next load)
  const data = loaded.session === session ? loaded.data : EMPTY;

  const load = useCallback(async () => {
    let bookings: unknown, stock: unknown;
    try {
      ({ bookings, stock } = loadReplyLists(await call('load')));
      if (!isList(bookings) || !isList(stock))
        throw new Error("n8n's reply has no bookings/stock (check the Build load reply node)");
    } catch (e) {
      setStatus(
        e instanceof TypeError
          ? 'Could not reach n8n — is it running?'
          : 'Could not load data: ' + errorMessage(e),
      );
      throw e;
    }
    setStatus('');
    setLoaded({
      session: currentSession(),
      data: normalizeLoad(bookings as Booking[], stock as StockRow[]),
    });
  }, [call, currentSession]);

  // While signed in: load now (the empty calendar is already drawn) and every 60 seconds
  useEffect(() => {
    // The state changes only once n8n answers (load awaits the request first), which is the
    // "update state when an external system responds" case effects are meant for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (signedIn) load().catch(() => {});
  }, [signedIn, load]);
  useAutoRefresh(() => load().catch(() => {}), REFRESH_MS, signedIn);

  /** Approve, decline, deliver, complete or cancel a booking, after the confirm question. */
  const act = useCallback(
    async (b: Booking, action: BookingAction, question: string) => {
      if (!confirm(question)) return;
      try {
        await call(action, { id: b.id });
        await load();
      } catch (e) {
        if (!(e instanceof AuthError)) alert(errorMessage(e));
      }
    },
    [call, load],
  );

  /** Shows a saved stock total right away (before the background reload). */
  const setStockTotal = useCallback((item: string, total: number) => {
    setLoaded((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        stock: prev.data.stock.map((s) => (s.item === item ? { ...s, total } : s)),
      },
    }));
  }, []);

  return { data, status, load, act, setStockTotal };
}
